<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Company;
use App\Models\Category;
use App\Models\Ticket;
use App\Models\TicketMessage;
use App\Models\ManagerAccount;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Créer catégories
        $this->call(CategorySeeder::class);

        // Créer 1 company
        $company = Company::factory()->create();

        // Créer 1 manager
        $manager = User::factory()->create([
            'name' => 'Manager User',
            'email' => 'manager@ticketing.com',
            'role' => 'manager',
            'password' => Hash::make('password'),
        ]);

        // Save manager credentials
        ManagerAccount::create([
            'email' => 'manager@ticketing.com',
            'password' => 'password',
        ]);

        // Créer 2 techniciens
        $technician1 = User::factory()->create([
            'name' => 'Technician One',
            'email' => 'tech1@ticketing.com',
            'role' => 'technician',
            'password' => Hash::make('password'),
        ]);

        // Save tech1 credentials
        ManagerAccount::create([
            'email' => 'tech1@ticketing.com',
            'password' => 'password',
        ]);

        $technician2 = User::factory()->create([
            'name' => 'Technician Two',
            'email' => 'tech2@ticketing.com',
            'role' => 'technician',
            'password' => Hash::make('password'),
        ]);

        // Save tech2 credentials
        ManagerAccount::create([
            'email' => 'tech2@ticketing.com',
            'password' => 'password',
        ]);

        $technicians = collect([$technician1, $technician2]);

        // Créer 2 clients
        $client1 = User::factory()->create([
            'name' => 'Client One',
            'email' => 'client1@ticketing.com',
            'role' => 'client',
            'company_id' => $company->id,
            'password' => Hash::make('password'),
        ]);

        // Save client1 credentials
        ManagerAccount::create([
            'email' => 'client1@ticketing.com',
            'password' => 'password',
        ]);

        $client2 = User::factory()->create([
            'name' => 'Client Two',
            'email' => 'client2@ticketing.com',
            'role' => 'client',
            'company_id' => $company->id,
            'password' => Hash::make('password'),
        ]);

        // Save client2 credentials
        ManagerAccount::create([
            'email' => 'client2@ticketing.com',
            'password' => 'password',
        ]);

        // Créer 20 tickets variés
        $categories = Category::all();
        $statuses = ['open', 'in_progress', 'pending', 'resolved', 'closed'];
        $priorities = ['low', 'normal', 'high', 'critical'];

        $clients = collect([$client1, $client2]);

        // Initialiser Faker pour FR et EN
        $fakerFr = \Faker\Factory::create('fr_FR');
        $fakerEn = \Faker\Factory::create('en_US');

        foreach (range(1, 20) as $i) {
            $client = $clients->random();
            $locale = rand(0, 1) ? 'fr' : 'en';
            $faker = $locale === 'fr' ? $fakerFr : $fakerEn;

            $ticket = Ticket::create([
                'ticket_number' => 'TK-2024-' . str_pad($i, 4, '0', STR_PAD_LEFT),
                'subject' => rtrim($faker->sentence(), '.'), // Enlever le point final pour le titre
                'description' => $faker->paragraph(3),
                'company_id' => $client->company_id,
                'user_id' => $client->id,
                'category_id' => $categories->random()->id,
                'priority' => fake()->randomElement($priorities),
                'status' => fake()->randomElement($statuses),
                'assigned_to' => fake()->boolean(70) ? $technicians->random()->id : null,
                'created_at' => now()->subDays(rand(0, 30)),
            ]);

            // Ajouter 2-5 messages par ticket
            foreach (range(1, rand(2, 5)) as $j) {
                // Mélanger parfois les langues dans les messages ou garder la même
                $msgFaker = (rand(0, 10) > 8) ? ($locale === 'fr' ? $fakerEn : $fakerFr) : $faker;

                TicketMessage::create([
                    'ticket_id' => $ticket->id,
                    'user_id' => fake()->randomElement([$technicians->random()->id, $client->id]),
                    'message' => $msgFaker->paragraph(),
                    'is_internal' => fake()->boolean(20),
                    'created_at' => $ticket->created_at->addHours($j * 2),
                ]);
            }

            // Si résolu, ajouter resolved_at
            if (in_array($ticket->status, ['resolved', 'closed'])) {
                $ticket->resolved_at = $ticket->created_at->addHours(rand(2, 48));
                if ($ticket->status === 'closed') {
                    $ticket->closed_at = $ticket->resolved_at->addHours(rand(1, 24));
                }
                $ticket->save();
            }
        }
    }
}
