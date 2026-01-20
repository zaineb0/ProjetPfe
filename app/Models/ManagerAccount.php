<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Role: Stores secondary credentials for manager accounts, used for synchronization across authentication systems.
 */
class ManagerAccount extends Model
{
    protected $fillable = ['email', 'password'];

    /**
     * Relationship to User
     */
    public function user()
    {
        return $this->belongsTo(User::class, 'email', 'email');
    }
}
