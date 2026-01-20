<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Role: Represents a classification category for tickets (e.g., Hardware, Software).
 */
class Category extends Model
{
    use HasFactory;
    protected $fillable = ['name', 'color'];

}
