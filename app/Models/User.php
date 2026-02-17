<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use App\Notifications\VerifyEmailWithCode;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

/**
 * Role: Represents a system user with specific roles (Client, Technician, Manager) and handles authentication.
 */
class User extends Authenticatable implements MustVerifyEmail
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'company_id',
        'phone',
        'avatar',
        'role',
        'is_active',
        'verification_code',
        'verification_code_expires_at',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
        'verification_code',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_active' => 'boolean',
            'verification_code_expires_at' => 'datetime',
        ];
    }

    public function company()
    {
        return $this->belongsTo(Company::class);
    }

    public function assignedTickets()
    {
        return $this->hasMany(Ticket::class, 'assigned_to');
    }

    /**
     * Tickets created by the user (as a client).
     */
    public function tickets()
    {
        return $this->hasMany(Ticket::class, 'user_id');
    }

    /**
     * Determine if the user has verified their email address.
     *
     * @return bool
     */
    public function hasVerifiedEmail()
    {
        if (in_array(strtolower($this->role), ['technician', 'manager'])) {
            return true;
        }

        return !is_null($this->email_verified_at);
    }

    /**
     * Send the email verification notification.
     *
     * @return void
     */
    public function sendEmailVerificationNotification()
    {
        // Skip verification for technicians and managers
        if (in_array(strtolower($this->role), ['technician', 'manager'])) {
            return;
        }

        // Generate a 6-digit code
        $this->verification_code = rand(100000, 999999);
        $this->verification_code_expires_at = now()->addMinutes(30);
        $this->save();

        $this->notify(new VerifyEmailWithCode($this->verification_code));
    }

    /**
     * Relationship to ManagerAccount
     */
    public function managerAccount()
    {
        return $this->hasOne(ManagerAccount::class, 'email', 'email');
    }

    /**
     * Boot method to handle cascading deletes
     */
    protected static function boot()
    {
        parent::boot();

        // Validate that clients must have a company_id before creation
        static::creating(function ($user) {
            if (strtolower($user->role) === 'client' && !$user->company_id) {
                throw new \InvalidArgumentException('Client users must be associated with a company. Please assign a company_id.');
            }
        });

        // Validate on update as well
        static::updating(function ($user) {
            if (strtolower($user->role) === 'client' && !$user->company_id) {
                throw new \InvalidArgumentException('Client users must be associated with a company. Cannot remove company_id from a client.');
            }
        });

        // When a user is deleted, also delete their manager account
        static::deleting(function ($user) {
            ManagerAccount::where('email', $user->email)->delete();
        });
    }
}
