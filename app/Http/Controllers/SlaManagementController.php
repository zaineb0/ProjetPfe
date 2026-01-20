<?php

namespace App\Http\Controllers;

use App\Models\SlaRule;
use App\Models\BusinessHour;
use App\Models\AutomationRule;
use Illuminate\Http\Request;
use Inertia\Inertia;

/**
 * Role: Manages SLA configurations, business hours, and automated processing rules.
 */
class SlaManagementController extends Controller
{
    public function index()
    {
        return Inertia::render('Manager/Settings/Sla', [
            'slaRules' => SlaRule::all(),
            'businessHours' => BusinessHour::all(),
            'automationRules' => AutomationRule::all(),
        ]);
    }

    public function updateSla(Request $request, SlaRule $rule)
    {
        $validated = $request->validate([
            'response_time_hours' => 'required|integer|min:0',
            'resolution_time_hours' => 'required|integer|min:0',
        ]);

        $rule->update($validated);
        return back()->with('success', 'SLA rule updated.');
    }

    public function updateBusinessHours(Request $request, BusinessHour $hour)
    {
        $validated = $request->validate([
            'open_at' => 'required',
            'close_at' => 'required',
            'is_closed' => 'required|boolean',
        ]);

        $hour->update($validated);
        return back()->with('success', 'Business hours updated.');
    }

    public function storeAutomationRule(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string',
            'trigger' => 'required|string',
            'conditions' => 'required|array',
            'actions' => 'required|array',
        ]);

        AutomationRule::create($validated);
        return back()->with('success', 'Automation rule created.');
    }
}
