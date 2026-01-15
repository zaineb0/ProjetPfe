<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Ticket;
use App\Models\Company;
use App\Models\Category;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TicketAutomationTest extends TestCase
{
    use RefreshDatabase;

    public function test_ticket_auto_assignment_and_sla()
    {
        // Setup
        $company = Company::factory()->create();
        $user = User::factory()->create(['company_id' => $company->id, 'role' => 'client']);
        $technician = User::factory()->create(['company_id' => $company->id, 'role' => 'technician']);
        $category = Category::factory()->create();

        $this->actingAs($user);

        // Action: Create Ticket
        $response = $this->postJson('/api/tickets', [
            'subject' => 'Test Ticket',
            'description' => 'Help me',
            'priority' => 'high', // Should trigger 4h/24h SLA
            'category_id' => $category->id,
        ]);

        // Assert
        $response->assertStatus(201);

        $ticket = Ticket::first();

        // Auto-assignment check
        $this->assertEquals($technician->id, $ticket->assigned_to);

        // SLA Check (High Priority)
        $this->assertNotNull($ticket->response_due_at);
        $this->assertNotNull($ticket->resolution_due_at);

        // Roughly check dates (within a minute tolerance if needed, but just checking they exist and are future is defined in logic)
        // High priority = +4 hours response, +24 hours resolution
        $this->assertTrue($ticket->response_due_at->gt(now()));
        $this->assertTrue($ticket->resolution_due_at->gt($ticket->response_due_at));
    }

    public function test_internal_messages_visibility()
    {
        $company = Company::factory()->create();
        $technician = User::factory()->create(['company_id' => $company->id, 'role' => 'technician']);
        $client = User::factory()->create(['company_id' => $company->id, 'role' => 'client']);
        $category = Category::factory()->create();

        $ticket = Ticket::factory()->create([
            'user_id' => $client->id,
            'company_id' => $company->id,
            'category_id' => $category->id
        ]);

        // Technician adds internal note
        $this->actingAs($technician);
        $this->postJson("/api/tickets/{$ticket->id}/messages", [
            'message' => 'Secret note',
            'is_internal' => true
        ])->assertStatus(201);

        // Client views ticket - Should NOT see note
        $this->actingAs($client);
        $response = $this->getJson("/api/tickets/{$ticket->id}");

        // In the JSON structure, messages should be filtered
        $messages = $response->json('messages');
        $this->assertCount(0, $messages); // Assuming factory didn't create other messages

        // Technician views ticket - Should SEE note
        $this->actingAs($technician);
        $response = $this->getJson("/api/tickets/{$ticket->id}");
        $messages = $response->json('messages');
        $this->assertCount(1, $messages);
        $this->assertEquals('Secret note', $messages[0]['message']);
    }
}
