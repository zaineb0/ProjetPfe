<?php

namespace Database\Seeders;

use App\Models\BusinessHour;
use App\Models\SlaRule;
use Illuminate\Database\Seeder;

class SlaAndBusinessHoursSeeder extends Seeder
{
    public function run(): void
    {
        // Default SLA Rules
        $slaRules = [
            ['priority' => 'low', 'response_time_hours' => 48, 'resolution_time_hours' => 96],
            ['priority' => 'normal', 'response_time_hours' => 24, 'resolution_time_hours' => 72],
            ['priority' => 'high', 'response_time_hours' => 8, 'resolution_time_hours' => 24],
            ['priority' => 'critical', 'response_time_hours' => 2, 'resolution_time_hours' => 6],
        ];

        foreach ($slaRules as $rule) {
            SlaRule::updateOrCreate(['priority' => $rule['priority']], $rule);
        }

        // Default Business Hours
        $days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
        foreach ($days as $day) {
            BusinessHour::updateOrCreate(['day' => $day], [
                'open_at' => '09:00:00',
                'close_at' => '18:00:00',
                'is_closed' => in_array($day, ['Saturday', 'Sunday']),
            ]);
        }
    }
}
