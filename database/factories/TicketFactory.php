<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\Company;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class TicketFactory extends Factory
{
    public function definition(): array
    {
        return [
            'ticket_number' => 'TK-' . fake()->unique()->numberBetween(1000, 9999),
            'company_id' => Company::factory(),
            'user_id' => User::factory(),
            'category_id' => Category::inRandomOrder()->first()?->id ?? Category::factory(),
            'priority' => fake()->randomElement(['low', 'normal', 'high', 'critical']),
            'status' => 'open',
            'subject' => fake()->sentence(),
            'description' => fake()->paragraph(),
        ];
    }
}
