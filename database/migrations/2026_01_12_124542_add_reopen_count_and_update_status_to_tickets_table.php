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
            $table->integer('reopen_count')->default(0)->after('status');
        });

        // Update Enum to include 'reopened'
        // Using raw statement for MariaDB/MySQL compatibility
        \DB::statement("ALTER TABLE tickets MODIFY COLUMN status ENUM('open', 'in_progress', 'pending', 'resolved', 'closed', 'reopened') DEFAULT 'open'");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Revert Enum
        \DB::statement("UPDATE tickets SET status = 'open' WHERE status = 'reopened'");
        \DB::statement("ALTER TABLE tickets MODIFY COLUMN status ENUM('open', 'in_progress', 'pending', 'resolved', 'closed') DEFAULT 'open'");

        Schema::table('tickets', function (Blueprint $table) {
            $table->dropColumn('reopen_count');
        });
    }
};
