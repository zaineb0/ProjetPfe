import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Users, Clock, CheckCircle2, TrendingUp, Settings } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface Technician {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    is_active: boolean; // Added is_active property
    active_tickets: number;
    avg_resolution_time: number;
    resolution_rate: number;
}

interface TeamIndexProps {
    technicians: Technician[];
}

export default function TeamIndex({ technicians }: TeamIndexProps) {
    const breadcrumbs = [
        { title: 'Manager Dashboard', href: '/manager/dashboard' },
        { title: 'Team Management', href: '/manager/team' },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Team Management" />

            <div className="p-6 space-y-6">
                <div>
                    <h1 className="text-2xl font-bold">Team Management</h1>
                    <p className="text-muted-foreground">Monitor technician performance and workload.</p>
                </div>

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {technicians.map((tech) => (
                        <div key={tech.id} className="bg-white border rounded-xl p-6 shadow-sm flex flex-col items-center text-center space-y-4">
                            <div className="relative">
                                <Avatar className="h-20 w-20">
                                    <AvatarImage src={tech.avatar} />
                                    <AvatarFallback className="text-xl">{tech.name.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div className={`absolute bottom-0 right-0 h-4 w-4 rounded-full border-2 border-white ${tech.is_active ? 'bg-green-500' : 'bg-red-500'}`} />
                            </div>

                            <div className="text-center">
                                <h2 className="text-xl font-bold flex items-center justify-center gap-2">
                                    {tech.name}
                                    {!tech.is_active && <Badge variant="destructive" className="h-4 text-[8px] px-1 uppercase font-bold">Inactive</Badge>}
                                </h2>
                                <p className="text-sm text-muted-foreground">{tech.email}</p>
                            </div>

                            <div className="flex flex-wrap justify-center gap-2">
                                <Badge variant="outline">{tech.active_tickets} Active Tickets</Badge>
                                <Badge variant={tech.resolution_rate > 80 ? 'default' : 'secondary'}>{tech.resolution_rate}% Resolved</Badge>
                            </div>

                            <div className="grid grid-cols-2 gap-4 w-full pt-4 border-t">
                                <div className="space-y-1 text-center">
                                    <p className="text-xs text-muted-foreground uppercase">Avg Time</p>
                                    <div className="flex items-center justify-center gap-1 font-bold">
                                        <Clock className="w-3 h-3" />
                                        {Math.round(tech.avg_resolution_time)}h
                                    </div>
                                </div>
                                <div className="space-y-1 text-center">
                                    <p className="text-xs text-muted-foreground uppercase">Success Rate</p>
                                    <div className="flex items-center justify-center gap-1 font-bold text-green-600">
                                        <TrendingUp className="w-3 h-3" />
                                        {tech.resolution_rate}%
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-2 w-full pt-2">
                                <Link href={`/manager/team/${tech.id}`} className="w-full">
                                    <Button variant="outline" className="w-full gap-2">
                                        <Settings className="w-4 h-4" />
                                        Manage
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}
