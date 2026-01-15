<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class Attachment extends Model
{
    use HasFactory;

    protected $fillable = [
        'attachable_type',
        'attachable_id',
        'filename',
        'original_filename',
        'path',
        'mime_type',
        'size',
        'uploaded_by',
    ];

    /**
     * Get the parent attachable model (Ticket or TicketMessage).
     */
    public function attachable(): MorphTo
    {
        return $this->morphTo();
    }
}
