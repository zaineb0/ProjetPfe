<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Role: Represents an individual message or response within a ticket conversation.
 */
class TicketMessage extends Model
{
    protected $fillable = ['ticket_id', 'user_id', 'message', 'is_internal', 'is_from_email'];

    public function ticket()
    {
        return $this->belongsTo(Ticket::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function attachments()
    {
        return $this->morphMany(Attachment::class, 'attachable');
    }

}
