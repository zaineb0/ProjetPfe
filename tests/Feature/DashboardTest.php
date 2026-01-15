<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Ticket;
use App\Models\Category;
use App\Models\Company;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_dashboard_requires_authentication()
    {
        $response = $this->get('/dashboard');
        $response->assertRedirect('/login');
    }

    public function test_dashboard_returns_correct_stats()
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $company = Company::factory()->create();
        $category = Category::create(['name' => 'General', 'color' => 'blue']);

        Ticket::factory()->create([
            'status' => 'open',
            'priority' => 'critical',
            'company_id' => $company->id,
            'category_id' => $category->id
        ]);

        $response = $this->actingAs($admin)->get('/dashboard');

        $response->assertStatus(200);
        $response->assertInertia(
            fn($page) => $page
                ->component('dashboard')
                ->where('stats.total', 1)
                ->where('stats.open', 1)
                ->where('stats.critical', 1)
        );
    }

    public function test_dashboard_export_csv_works()
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $response = $this->actingAs($admin)->get('/export/tickets/csv');
        $response->assertStatus(200);
        $this->assertStringContainsString('text/csv', $response->headers->get('Content-Type'));
    }

    public function test_dashboard_export_pdf_works()
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $response = $this->actingAs($admin)->get('/export/tickets/pdf');
        $response->assertStatus(200);
        $response->assertHeader('Content-Type', 'application/pdf');
    }
}