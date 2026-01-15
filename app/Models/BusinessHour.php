<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class BusinessHour extends Model
{
    use HasFactory;

    protected $fillable = [
        'day',
        'open_at',
        'close_at',
        'is_closed',
    ];

    protected $casts = [
        'is_closed' => 'boolean',
    ];
}
