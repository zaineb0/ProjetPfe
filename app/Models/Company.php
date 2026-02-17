<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Role: Represents a client company that users belong to and tickets are associated with.
 */
class Company extends Model
{
    use \Illuminate\Database\Eloquent\Factories\HasFactory;

    protected $fillable = [
        'name',
        'email',
        'address',
        'phone',
        'domain',
        'email_domain',
        'sla_response_time',
        'sla_resolution_time',
        'is_active',
    ];

    public function users()
    {
        return $this->hasMany(User::class);
    }

    public function tickets()
    {
        return $this->hasMany(Ticket::class);
    }

}
