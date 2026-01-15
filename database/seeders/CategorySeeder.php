<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['name' => 'Support Technique', 'color' => 'blue'],
            ['name' => 'Facturation', 'color' => 'green'],
            ['name' => 'Commercial', 'color' => 'purple'],
            ['name' => 'Logiciel', 'color' => 'orange'],
            ['name' => 'Matériel', 'color' => 'red'],
        ];

        foreach ($categories as $category) {
            Category::firstOrCreate(['name' => $category['name']], $category);
        }
    }
}
