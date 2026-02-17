<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTicketRequest;
use App\Models\Attachment;
use App\Models\Ticket;
use App\Models\TicketMessage;
use App\Models\User;
use App\Notifications\NewTicketNotification;
use App\Services\TicketService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class TicketController extends Controller
{
    protected $ticketService;

    public function __construct(TicketService $ticketService)
    {
        $this->ticketService = $ticketService;
    }
    /**
     * Display a listing of tickets.
     */
    public function index(Request $request)
    {
        // Add filters here (status, priority, etc.) (Phase 2)
        // Check role permissions (Phase 2)

        $tickets = Ticket::with(['user', 'company', 'category', 'assignedTo'])
            ->latest()
            ->paginate(15);

        return response()->json($tickets);
    }

    /**
     * Store a newly created ticket in storage.
     */
    public function store(StoreTicketRequest $request)
    {
        $user = $request->user();

        // Block technicians from creating tickets
        if ($user->role === 'technician') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        // Enforce that clients MUST have a company_id
        if (strtolower($user->role) === 'client' && !$user->company_id) {
            return response()->json([
                'message' => 'Client must be associated with a company to create tickets.',
                'error' => 'MISSING_COMPANY_ASSOCIATION'
            ], 403);
        }

        $validated = $request->validated();

        $sla = $this->ticketService->calculateSla($validated['priority']);
        $assignedTo = $this->ticketService->autoAssignTechnician();

        DB::beginTransaction();
        try {
            $ticket = Ticket::create([
                'ticket_number' => $this->generateTicketNumber(),
                'user_id' => $user->id,
                'company_id' => $user->company_id, // Use authenticated user's company
                'category_id' => $validated['category_id'],
                'priority' => $validated['priority'],
                'status' => 'open',
                'subject' => $validated['subject'],
                'description' => $validated['description'],
                'response_due_at' => $sla['response_due_at'],
                'resolution_due_at' => $sla['resolution_due_at'],
                'assigned_to' => $assignedTo,
            ]);

            // Notify assigned technician if any
            if ($ticket->assigned_to) {
                // Notifying the specific technician
                $ticket->assignedTo->notify(new NewTicketNotification($ticket));
            } else {
                // Fallback: Notify all technicians if no one assigned (shouldn't happen with logic but good safety)
                $technicians = User::where('role', 'technician')->get();
                foreach ($technicians as $technician) {
                    /** @var \App\Models\User $technician */
                    $technician->notify(new NewTicketNotification($ticket));
                }
            }

            if ($request->hasFile('attachments')) {
                foreach ($request->file('attachments') as $file) {
                    $path = $file->store('attachments', 'public');

                    Attachment::create([
                        'attachable_type' => Ticket::class,
                        'attachable_id' => $ticket->id,
                        'filename' => $file->getClientOriginalName(),
                        'original_filename' => $file->getClientOriginalName(),
                        'path' => $path,
                        'mime_type' => $file->getMimeType(),
                        'size' => $file->getSize(),
                        'uploaded_by' => $request->user()->id,
                    ]);
                }
            }

            DB::commit();
            return response()->json($ticket, 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Error creating ticket: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Display the specified ticket.
     */
    public function show(Request $request, string $id)
    {
        $ticket = Ticket::with(['user', 'company', 'category', 'assignedTo', 'attachments'])
            ->with([
                'messages' => function ($query) use ($request) {
                    $query->with(['user', 'attachments']);
                    // Hide internal messages from non-technicians
                    if ($request->user()->role === 'client') {
                        $query->where('is_internal', false);
                    }
                }
            ])
            ->findOrFail($id);

        return response()->json($ticket);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        // Generalized update (Phase 2 for detailed edits)
    }

    public function updateStatus(Request $request, Ticket $ticket)
    {
        $validated = $request->validate([
            'status' => 'required|in:open,in_progress,pending,resolved,closed'
        ]);

        $ticket->update(['status' => $validated['status']]);

        // Log activity (Phase 2)

        return response()->json($ticket);
    }

    public function addMessage(Request $request, Ticket $ticket)
    {
        $validated = $request->validate([
            'message' => 'required|string',
            'is_internal' => 'boolean',
            'attachments.*' => 'nullable|file|max:10240',
        ]);

        DB::beginTransaction();
        try {
            $message = TicketMessage::create([
                'ticket_id' => $ticket->id,
                'user_id' => $request->user()->id,
                'message' => $validated['message'],
                'is_internal' => $validated['is_internal'] ?? false,
                'is_from_email' => false,
            ]);

            if ($request->hasFile('attachments')) {
                foreach ($request->file('attachments') as $file) {
                    $path = $file->store('attachments', 'public');

                    Attachment::create([
                        'attachable_type' => TicketMessage::class,
                        'attachable_id' => $message->id,
                        'filename' => $file->getClientOriginalName(),
                        'original_filename' => $file->getClientOriginalName(),
                        'path' => $path,
                        'mime_type' => $file->getMimeType(),
                        'size' => $file->getSize(),
                        'uploaded_by' => $request->user()->id,
                    ]);
                }
            }

            DB::commit();
            return response()->json($message->load('user', 'attachments'), 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Error adding message'], 500);
        }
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
}
