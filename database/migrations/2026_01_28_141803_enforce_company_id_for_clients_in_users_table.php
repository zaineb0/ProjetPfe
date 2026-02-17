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
        // First, ensure all existing clients have a company_id
        // Assign clients without company to the first available company
        $firstCompany = DB::table('companies')->first();

        // If no company exists, create a default one
        if (!$firstCompany) {
            $defaultCompanyId = DB::table('companies')->insertGetId([
                'name' => 'Default Company',
                'email' => 'contact@default.com',
                'created_at' => now(),
                'updated_at' => now(),
                'is_active' => true,
            ]);
            $firstCompany = DB::table('companies')->find($defaultCompanyId);
        }

        if ($firstCompany) {
            DB::table('users')
                ->where('role', 'client')
                ->whereNull('company_id')
                ->update(['company_id' => $firstCompany->id]);
        }

        // Verify all clients now have a company_id
        $clientsWithoutCompany = DB::table('users')
            ->where('role', 'client')
            ->whereNull('company_id')
            ->count();

        if ($clientsWithoutCompany > 0) {
            throw new \Exception("Cannot enforce company_id constraint: {$clientsWithoutCompany} clients still have no company assigned. Please create at least one company first.");
        }

        \Log::info("Company ID enforcement migration completed successfully. All clients now have company associations.");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // No structural changes to reverse, but log the rollback
        \Log::info('Rolled back company_id enforcement for clients');
    }
};
