<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Role: Defines Service Level Agreement (SLA) rules for ticket response and resolution deadlines based on priority.
 */
class SlaRule extends Model
{
    use HasFactory;

    protected $fillable = [
        'priority',
        'response_time_hours',
        'resolution_time_hours',
    ];
}
