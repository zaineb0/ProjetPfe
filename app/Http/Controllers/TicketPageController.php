<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Ticket;
use App\Http\Requests\StoreTicketRequest;
use App\Models\User;
use App\Notifications\NewTicketNotification;
use App\Models\TicketActivity;
use Illuminate\Support\Facades\Log;
use Illuminate\Http\Request;
use Inertia\Inertia;

/**
 * Role: Manages the full lifecycle of tickets via the web interface, including creation, assignment, and messaging.
 */
class TicketPageController extends Controller
{
    public function index(Request $request)
    {
        Log::info('TicketPageController@index hit', ['user' => $request->user()->email]);
        $user = $request->user();
        $query = Ticket::with(['creator', 'category', 'company', 'assignedTo']);

        // Role based filtering
        if ($user->role === 'client') {
            $query->where('user_id', $user->id);
        }
        // Technicians can now see ALL tickets (Shared Inbox)
        // elseif ($user->role === 'technician') {
        //    $query->where('assigned_to', $user->id);
        // }

        // Filters
        if ($request->filled('search')) {
            $query->where(function ($q) use ($request) {
                $q->where('subject', 'like', '%' . $request->search . '%')
                    ->orWhere('ticket_number', 'like', '%' . $request->search . '%');
            });
        }

        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->filled('priority') && $request->priority !== 'all') {
            $query->where('priority', $request->priority);
        }

        if ($request->filled('category_id') && $request->category_id !== 'all') {
            $query->where('category_id', $request->category_id);
        }

        if ($request->filled('country') && $request->country !== 'all') {
            $query->where('country', $request->country);
        }

        if ($request->filled('date_from')) {
            $query->whereDate('created_at', '>=', $request->date_from);
        }

        if ($request->filled('date_to')) {
            $query->whereDate('created_at', '<=', $request->date_to);
        }

        $perPage = $request->input('per_page', 10);
        $tickets = $query->latest()->paginate($perPage)->withQueryString();

        return Inertia::render('tickets/index', [
            'tickets' => $tickets,
            'filters' => $request->only(['search', 'status', 'priority', 'category_id', 'country', 'date_from', 'date_to', 'per_page']),
            'categories' => Category::all(),
            'countries' => Ticket::whereNotNull('country')->distinct()->pluck('country')
        ]);
    }

    public function show($id)
    {
        $ticket = Ticket::with(['user', 'category', 'company', 'messages.user', 'messages.attachments', 'attachments'])
            ->findOrFail($id);

        $data = [
            'ticket' => $ticket
        ];

        if (auth()->user()->role === 'manager') {
            $data['technicians'] = User::where('role', 'technician')->get();
            $data['categories'] = Category::all();
        }

        return Inertia::render('tickets/show', $data);
    }

    public function create()
    {
        if (auth()->user()->role !== 'client') {
            abort(403, 'Unauthorized action.');
        }

        return Inertia::render('tickets/create', [
            'categories' => Category::all()
        ]);
    }

    public function store(StoreTicketRequest $request)
    {
        Log::info('TicketPageController@store hit', ['data' => $request->all()]);

        if ($request->user()->role !== 'client') {
            Log::warning('Unauthorized ticket creation attempt', ['user_id' => $request->user()->id, 'role' => $request->user()->role]);
            abort(403, 'Unauthorized action.');
        }

        try {
            $validated = $request->validated();

            $priority = $validated['priority'];
            $slaRule = \App\Models\SlaRule::where('priority', $priority)->first();

            $responseDue = $slaRule ? now()->addHours($slaRule->response_time_hours) : now()->addHours(24);
            $resolutionDue = $slaRule ? now()->addHours($slaRule->resolution_time_hours) : now()->addHours(72);

            // Auto-assign to technician with least active tickets (round-robin)
            /** @var \App\Models\User $technician */
            $technician = User::where('role', 'technician')
                ->withCount([
                    'assignedTickets' => function ($query) {
                        $query->whereNotIn('status', ['resolved', 'closed']);
                    }
                ])
                ->orderBy('assigned_tickets_count', 'asc')
                ->first();

            $ticket = Ticket::create([
                'ticket_number' => $this->generateTicketNumber(),
                'user_id' => $request->user()->id,
                'company_id' => $request->user()->company_id,
                'category_id' => $validated['category_id'],
                'priority' => $priority,
                'status' => $technician ? 'in_progress' : 'open',
                'assigned_to' => $technician?->id,
                'subject' => $validated['subject'],
                'description' => $validated['description'],
                'country' => $validated['country'] ?? null,
                'response_due_at' => $responseDue,
                'resolution_due_at' => $resolutionDue,
            ]);

            Log::info('Ticket created successfully', ['ticket_id' => $ticket->id]);

            // Notify assigned technician if exists, otherwise notify all technicians
            try {
                if ($technician) {
                    $technician->notify(new NewTicketNotification($ticket));
                } else {
                    $technicians = User::where('role', 'technician')->get();
                    foreach ($technicians as $tech) {
                        /** @var \App\Models\User $tech */
                        $tech->notify(new NewTicketNotification($ticket));
                    }
                }
            } catch (\Exception $e) {
                Log::error('Failed to send ticket notifications', ['error' => $e->getMessage()]);
                // We keep going so the ticket is still created
            }

            return redirect('/tickets')
                ->with('success', 'Ticket created successfully.');
        } catch (\Exception $e) {
            Log::error('Ticket creation failed', ['error' => $e->getMessage(), 'trace' => $e->getTraceAsString()]);
            return back()->withErrors(['error' => 'Une erreur est survenue lors de la création du ticket: ' . $e->getMessage()])->withInput();
        }
    }

    public function destroy(Ticket $ticket)
    {
        $ticket->delete();
        return redirect()->route('tickets.index')
            ->with('success', 'Ticket supprimé avec succès.');
    }

    protected function generateTicketNumber(): string
    {
        $prefix = 'TK-' . date('Y') . '-';
        $lastTicket = Ticket::where('ticket_number', 'like', "$prefix%")->orderBy('id', 'desc')->first();

        if ($lastTicket) {
            $lastNumber = intval(substr($lastTicket->ticket_number, strlen($prefix)));
            $newNumber = $lastNumber + 1;
        } else {
            $newNumber = 1;
        }

        return $prefix . str_pad($newNumber, 4, '0', STR_PAD_LEFT);
    }

    public function storeMessage(Request $request, Ticket $ticket)
    {
        $validated = $request->validate([
            'message' => 'required|string',
            'attachments.*' => 'nullable|file|max:10240', // 10MB max
            'is_internal' => 'nullable|boolean',
        ]);

        $isInternal = $request->boolean('is_internal');

        $message = $ticket->messages()->create([
            'user_id' => $request->user()->id,
            'message' => $validated['message'],
            'is_internal' => $isInternal,
        ]);

        if ($request->hasFile('attachments')) {
            foreach ($request->file('attachments') as $file) {
                $path = $file->store('attachments', 'public');

                $message->attachments()->create([
                    'filename' => $file->getClientOriginalName(),
                    'original_filename' => $file->getClientOriginalName(),
                    'path' => $path,
                    'mime_type' => $file->getMimeType(),
                    'size' => $file->getSize(),
                    'uploaded_by' => $request->user()->id,
                ]);
            }
        }

        // SLA Tracking
        if (in_array($request->user()->role, ['technician', 'manager']) && is_null($ticket->first_responded_at)) {
            $ticket->first_responded_at = now();
            // Check if response was in time
            if ($ticket->response_due_at && $ticket->first_responded_at <= $ticket->response_due_at) {
                $ticket->sla_status = 'respected';
            } else {
                $ticket->sla_status = 'violated';
            }
        }

        // Update ticket updated_at
        $ticket->touch();

        // Notify relevant parties
        // Do NOT notify if it is an internal note
        if (!$isInternal) {
            $currentUser = $request->user();
            $recipient = null;

            if ($currentUser->id === $ticket->user_id) {
                // Client replied, notify assignee if exists
                $recipient = $ticket->assignedTo;
            } else {
                // Staff replied, notify ticket creator
                $recipient = $ticket->creator;
            }

            if ($recipient) {
                $recipient->notify(new \App\Notifications\TicketReplyNotification($ticket, $message));
            }
        }

        return back()->with('success', 'Message posted successfully.');
    }
    public function assign(Request $request, Ticket $ticket)
    {
        $this->authorizeManager();
        $validated = $request->validate(['assigned_to' => 'required|exists:users,id']);
        $ticket->update(['assigned_to' => $validated['assigned_to'], 'status' => 'in_progress']);

        // Log activity
        TicketActivity::create([
            'ticket_id' => $ticket->id,
            'user_id' => auth()->id(),
            'activity_type' => 'assigned',
            'properties' => ['assigned_to' => $validated['assigned_to']]
        ]);

        return back()->with('success', 'Ticket assigned successfully.');
    }

    public function updatePriority(Request $request, Ticket $ticket)
    {
        $this->authorizeManager();
        $validated = $request->validate(['priority' => 'required|in:low,normal,high,critical']);
        $ticket->update(['priority' => $validated['priority']]);

        return back()->with('success', 'Priority updated.');
    }

    public function updateCategory(Request $request, Ticket $ticket)
    {
        $this->authorizeManager();
        $validated = $request->validate(['category_id' => 'required|exists:categories,id']);
        $ticket->update(['category_id' => $validated['category_id']]);

        return back()->with('success', 'Category updated.');
    }

    public function updateStatus(Request $request, Ticket $ticket)
    {
        // Allow Managers OR the assigned Technician
        if (auth()->user()->role !== 'manager') {
            // Allow any technician to update status (Shared Inbox)
            if (auth()->user()->role !== 'technician') {
                abort(403, 'Unauthorized action.');
            }
        }
        $validated = $request->validate(['status' => 'required|in:open,in_progress,pending,resolved,closed,reopened']);

        $updateData = ['status' => $validated['status']];
        if ($validated['status'] === 'resolved') {
            $updateData['resolved_at'] = now();

            // Check resolution SLA
            if ($ticket->resolution_due_at) {
                if ($updateData['resolved_at'] <= $ticket->resolution_due_at) {
                    $updateData['sla_status'] = $ticket->sla_status === 'violated' ? 'violated' : 'respected';
                } else {
                    $updateData['sla_status'] = 'violated';
                }
            }
        } elseif ($validated['status'] === 'closed') {
            $updateData['closed_at'] = now();
        }

        $ticket->update($updateData);

        // Notify Client AFTER update (safeguard against mailer errors)
        if ($validated['status'] === 'resolved') {
            try {
                $ticket->user->notify(new \App\Notifications\TicketResolvedNotification($ticket));
            } catch (\Exception $e) {
                // Log error but allow flow to continue
                \Illuminate\Support\Facades\Log::error('Failed to send resolution notification: ' . $e->getMessage());
            }
        }

        return back()->with('success', 'Status updated.');
    }

    public function confirmResolution(Request $request, Ticket $ticket)
    {
        // Client confirms resolution -> Close Ticket
        if ($request->user()->id !== $ticket->user_id) {
            abort(403, 'Unauthorized.');
        }

        $ticket->update([
            'status' => 'closed',
            'closed_at' => now()
        ]);

        return back()->with('success', 'Ticket closed successfully.');
    }

    public function reopenTicket(Request $request, Ticket $ticket)
    {
        // Client reopens ticket -> Set to Reopened
        if ($request->user()->id !== $ticket->user_id) {
            abort(403, 'Unauthorized.');
        }

        $ticket->increment('reopen_count');
        $ticket->update([
            'status' => 'reopened',
            'resolved_at' => null,
            'closed_at' => null // Ensure it's not closed
        ]);

        // Notify Technician
        if ($ticket->assignedTo) {
            /** @var \App\Models\User $assignedTo */
            $assignedTo = $ticket->assignedTo;
            $assignedTo->notify(new \App\Notifications\TicketReopenedNotification($ticket));
        }

        // Check for Manager Escalation (Count > 3)
        if ($ticket->reopen_count > 3) {
            // Notify all managers? Or specific? For now all managers.
            $managers = User::where('role', 'manager')->get();
            foreach ($managers as $manager) {
                /** @var \App\Models\User $manager */
                $manager->notify(new \App\Notifications\TicketReopenedNotification($ticket));
            }
        }

        return back()->with('success', 'Ticket reopened.');
    }

    protected function authorizeManager()
    {
        if (auth()->user()->role !== 'manager') {
            abort(403, 'Unauthorized action.');
        }
    }
}
