<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Ticket;
use App\Models\Category;
use App\Models\Company;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TicketTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Category::create(['name' => 'Support', 'color' => 'blue']);
    }

    public function test_admin_can_see_all_tickets()
    {
        $admin = User::factory()->create(['role' => 'admin']);
        Ticket::factory()->count(3)->create(['company_id' => Company::factory()->create()->id]);

        $response = $this->actingAs($admin)->get('/tickets');

        $response->assertStatus(200);
        $response->assertInertia(fn($page) => $page->component('tickets/index'));
    }

    public function test_client_can_only_see_their_company_tickets()
    {
        $company1 = Company::factory()->create();
        $company2 = Company::factory()->create();

        $client = User::factory()->create(['role' => 'client', 'company_id' => $company1->id]);

        Ticket::factory()->create(['company_id' => $company1->id, 'user_id' => $client->id]);
        Ticket::factory()->create(['company_id' => $company2->id]);

        $response = $this->actingAs($client)->get('/tickets');

        $response->assertStatus(200);
        $response->assertInertia(fn($page) => $page->component('tickets/index'));
    }

    public function test_user_can_create_ticket()
    {
        $user = User::factory()->create(['role' => 'client', 'company_id' => Company::factory()->create()->id]);
        $category = Category::first();

        $response = $this->actingAs($user)->post('/tickets', [
            'subject' => 'Test Subject',
            'description' => 'Test Description',
            'category_id' => $category->id,
            'priority' => 'high',
        ]);

        $this->assertDatabaseHas('tickets', [
            'subject' => 'Test Subject',
            'user_id' => $user->id,
        ]);

        $response->assertRedirect();
    }
}
