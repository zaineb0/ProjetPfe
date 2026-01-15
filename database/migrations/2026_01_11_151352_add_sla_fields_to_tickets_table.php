<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('tickets', function (Blueprint $table) {
            $table->timestamp('response_due_at')->nullable()->after('description');
            $table->timestamp('resolution_due_at')->nullable()->after('response_due_at');
            $table->timestamp('first_responded_at')->nullable()->after('resolution_due_at');
            $table->enum('sla_status', ['none', 'respected', 'violated'])->default('none')->after('first_responded_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tickets', function (Blueprint $table) {
            $table->dropColumn(['response_due_at', 'resolution_due_at', 'first_responded_at', 'sla_status']);
        });
    }
};
