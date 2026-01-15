<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // For SQLite, we might need a different approach if it doesn't support changing ENUMs directly.
        // But Laravel 11+ handles this better.
        // However, the original migration used ->enum(). 
        // Let's modify the column.

        Schema::table('tickets', function (Blueprint $table) {
            $table->enum('status', ['open', 'in_progress', 'pending', 'resolved', 'closed', 'client_non_identifie'])->default('open')->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tickets', function (Blueprint $table) {
            $table->enum('status', ['open', 'in_progress', 'pending', 'resolved', 'closed'])->default('open')->change();
        });
    }
};
