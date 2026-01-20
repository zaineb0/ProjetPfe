<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Role: Represents the core ticket entity, tracking status, assignment, priority, and metadata for customer issues.
 */
class Ticket extends Model
{
    use HasFactory;
    protected $fillable = [
        'ticket_number',
        'company_id',
        'user_id',
        'assigned_to',
        'category_id',
        'priority',
        'status',
        'subject',
        'description',
        'country',
        'email_message_id',
        'resolved_at',
        'closed_at',
        'response_due_at',
        'resolution_due_at',
        'first_responded_at',
        'reopen_count',
        'sla_status',
    ];

    protected $casts = [
        'resolved_at' => 'datetime',
        'closed_at' => 'datetime',
        'response_due_at' => 'datetime',
        'resolution_due_at' => 'datetime',
        'first_responded_at' => 'datetime',
    ];

    public function company()
    {
        return $this->belongsTo(Company::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function assignedTo()
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function messages()
    {
        return $this->hasMany(TicketMessage::class);
    }

    public function attachments()
    {
        return $this->morphMany(Attachment::class, 'attachable');
    }

}
