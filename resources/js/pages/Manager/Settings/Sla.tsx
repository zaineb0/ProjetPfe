import { Head, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Settings, Clock, Zap, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';

interface SlaRule {
    id: number;
    priority: string;
    response_time_hours: number;
    resolution_time_hours: number;
}

interface BusinessHour {
    id: number;
    day: string;
    open_at: string;
    close_at: string;
    is_closed: boolean;
}

interface AutomationRule {
    id: number;
    name: string;
    trigger: string;
    is_active: boolean;
}

interface SlaSettingsProps {
    slaRules: SlaRule[];
    businessHours: BusinessHour[];
    automationRules: AutomationRule[];
}

export default function SlaSettings({ slaRules, businessHours, automationRules }: SlaSettingsProps) {
    const breadcrumbs = [
        { title: 'Manager Dashboard', href: '/manager/dashboard' },
        { title: 'SLA & Automation', href: '/manager/settings/sla' },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="SLA & Automation" />

            <div className="p-6 space-y-8 max-w-5xl mx-auto">
                <div className="flex justify-between items-end">
                    <div>
                        <h1 className="text-2xl font-bold">SLA & Automation</h1>
                        <p className="text-muted-foreground">Configure response times and service level agreements.</p>
                    </div>
                </div>

                {/* SLA Rules Section */}
                <div className="bg-white border rounded-xl overflow-hidden shadow-sm">
                    <div className="px-6 py-4 border-b flex items-center gap-2 font-bold">
                        <Clock className="w-5 h-5 text-blue-500" />
                        SLA Response & Resolution Targets
                    </div>
                    <div className="p-6">
                        <div className="grid gap-6">
                            {slaRules.map((rule) => (
                                <div key={rule.id} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end border-b pb-6 last:border-0 last:pb-0">
                                    <div>
                                        <Label className="uppercase text-xs font-bold text-gray-500 tracking-wider">Priority</Label>
                                        <p className="font-bold text-lg capitalize">{rule.priority}</p>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Response Time (Hours)</Label>
                                        <Input type="number" defaultValue={rule.response_time_hours} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Resolution Time (Hours)</Label>
                                        <div className="flex gap-2">
                                            <Input type="number" defaultValue={rule.resolution_time_hours} />
                                            <Button variant="outline">Save</Button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Automation Rules */}
                <div className="bg-white border rounded-xl overflow-hidden shadow-sm">
                    <div className="px-6 py-4 border-b flex justify-between items-center text-gray-900">
                        <h3 className="font-bold flex items-center gap-2">
                            <Zap className="w-5 h-5 text-yellow-500" /> Automation Rules
                        </h3>
                        <Button size="sm" className="gap-2">
                            <Plus className="w-4 h-4" /> Add Rule
                        </Button>
                    </div>
                    <div className="p-0">
                        {automationRules.length > 0 ? (
                            <table className="w-full text-sm text-left">
                                <thead className="bg-gray-50 text-gray-500 font-medium border-b">
                                    <tr>
                                        <th className="px-6 py-4">Rule Name</th>
                                        <th className="px-6 py-4">Trigger</th>
                                        <th className="px-6 py-4 text-center">Status</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y text-gray-600">
                                    {automationRules.map((rule) => (
                                        <tr key={rule.id}>
                                            <td className="px-6 py-4 font-medium">{rule.name}</td>
                                            <td className="px-6 py-4 capitalize">{rule.trigger.replace('_', ' ')}</td>
                                            <td className="px-6 py-4 text-center">
                                                <Checkbox checked={rule.is_active} />
                                            </td>
                                            <td className="px-6 py-4 text-right text-blue-600 font-medium hover:underline cursor-pointer">Edit</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : (
                            <div className="p-10 text-center text-muted-foreground">
                                No automation rules configured yet.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
