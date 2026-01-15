import { Head, Link, useForm, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { PriorityBadge } from '@/components/dashboard/priority-badge';
import { ChartContainer } from '@/components/dashboard/chart-container';
import {
    CheckCircle2,
    Clock,
    AlertCircle,
    BarChart3,
    PlayCircle,
    ArrowRight
} from 'lucide-react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { formatDistanceToNow } from 'date-fns';
import { Button } from '@/components/ui/button';
import { PeriodSelector } from '@/components/dashboard/period-selector';
import { resolveUrl } from '@/lib/utils';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend
);

interface DashboardProps {
    stats: {
        total_assigned: number;
        resolved_today: number;
        resolved_this_period: number;
        resolved_this_month: number;
        avg_resolution_time: number;
        resolution_rate: number;
        oldest_unresolved_days: number;
        urgent_count: number;
    };
    urgentTickets: any[];
    inProgressTickets: any[];
    statusDistribution: { status: string; count: number }[];
    categoryDistribution: { name: string; count: number }[];
    evolution: {
        labels: string[];
        assigned: number[];
        resolved: number[];
    };
    currentPeriod: number;
}

export default function TechnicianDashboard({
    stats,
    urgentTickets,
    inProgressTickets,
    statusDistribution,
    categoryDistribution,
    evolution,
    currentPeriod
}: DashboardProps) {
    const { post, processing } = useForm();

    const breadcrumbs = [
        { title: 'Dashboard', href: '/technician/dashboard' },
    ];

    const statusData = {
        labels: statusDistribution.map(s => s.status),
        datasets: [{
            data: statusDistribution.map(s => s.count),
            backgroundColor: [
                'rgba(59, 130, 246, 0.6)',
                'rgba(234, 179, 8, 0.6)',
                'rgba(249, 115, 22, 0.6)',
                'rgba(34, 197, 94, 0.6)',
            ],
            borderColor: [
                'rgb(59, 130, 246)',
                'rgb(234, 179, 8)',
                'rgb(249, 115, 22)',
                'rgb(34, 197, 94)',
            ],
            borderWidth: 1,
        }],
    };

    const categoryData = {
        labels: categoryDistribution.map(c => c.name),
        datasets: [{
            label: 'Tickets',
            data: categoryDistribution.map(c => c.count),
            backgroundColor: 'rgba(99, 102, 241, 0.6)',
            borderColor: 'rgb(99, 102, 241)',
            borderWidth: 1,
        }],
    };

    const evolutionData = {
        labels: evolution.labels,
        datasets: [
            {
                label: 'Assigned',
                data: evolution.assigned,
                borderColor: 'rgb(59, 130, 246)',
                backgroundColor: 'rgba(59, 130, 246, 0.5)',
                tension: 0.3,
            },
            {
                label: 'Resolved',
                data: evolution.resolved,
                borderColor: 'rgb(34, 197, 94)',
                backgroundColor: 'rgba(34, 197, 94, 0.5)',
                tension: 0.3,
            },
        ],
    };

    const handleStartTicket = (ticketId: number) => {
        post(`/technician/tickets/${ticketId}/start`);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Technician Dashboard" />

            <div className="p-6 space-y-6 max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <h1 className="text-3xl font-bold tracking-tight">Team Dashboard</h1>
                    <div className="flex items-center gap-3">
                        <PeriodSelector currentPeriod={currentPeriod} />
                        <div className="text-sm text-muted-foreground mr-4 hidden md:block">
                            Last updated: {new Date().toLocaleTimeString()}
                        </div>
                        <a href="/technician/export/excel" className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-3 gap-2">
                            Excel
                        </a>
                        <a href="/technician/export/pdf" className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-3 gap-2">
                            PDF
                        </a>
                    </div>
                </div>

                {/* Stat Cards */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        title="Assigned Tickets"
                        value={stats.total_assigned}
                        icon={BarChart3}
                        description="Total team tickets"
                    />
                    <StatCard
                        title="Urgent Tasks"
                        value={stats.urgent_count}
                        icon={AlertCircle}
                        iconClassName="text-red-500"
                        description="High & Critical priority"
                        className={stats.urgent_count > 0 ? "border-red-200" : ""}
                    />
                    <StatCard
                        title={`Resolved (${currentPeriod}d)`}
                        value={stats.resolved_this_period}
                        icon={CheckCircle2}
                        iconClassName="text-green-500"
                        description={`${stats.resolution_rate}% resolution rate`}
                    />
                    <StatCard
                        title="Avg. Res. Time"
                        value={`${stats.avg_resolution_time}h`}
                        icon={Clock}
                        iconClassName="text-blue-500"
                        description="Average hours per ticket"
                    />
                </div>

                {/* Charts Area */}
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
                    <ChartContainer title="Tickets by Status" className="lg:col-span-3">
                        <Doughnut data={statusData} options={{ maintainAspectRatio: false }} />
                    </ChartContainer>
                    <ChartContainer title="Tickets by Category" className="lg:col-span-4">
                        <Bar data={categoryData} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
                    </ChartContainer>
                </div>

                <ChartContainer title="7-Day Performance Trend">
                    <Line data={evolutionData} options={{
                        maintainAspectRatio: false,
                        scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
                    }} />
                </ChartContainer>

                <div className="grid gap-6 lg:grid-cols-2">
                    {/* Urgent Tickets Table */}
                    <div className="bg-white border rounded-lg shadow-sm overflow-hidden flex flex-col h-full">
                        <div className="px-6 py-4 border-bottom flex justify-between items-center bg-gray-50/50">
                            <h3 className="font-semibold text-lg flex items-center gap-2">
                                <AlertCircle className="w-5 h-5 text-red-500" />
                                Urgent Action Required
                            </h3>
                            <Link href="/tickets" className="text-sm text-blue-600 hover:underline">
                                View all
                            </Link>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                                    <tr>
                                        <th className="px-6 py-3">Ticket</th>
                                        <th className="px-6 py-3">Client</th>
                                        <th className="px-6 py-3">Priority</th>
                                        <th className="px-6 py-3">Created</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {urgentTickets.length > 0 ? urgentTickets.map((ticket) => (
                                        <tr key={ticket.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4">
                                                <Link href={resolveUrl(`/tickets/${ticket.id}`)} className="font-medium text-blue-600 hover:underline">
                                                    #{ticket.ticket_number}
                                                </Link>
                                                <p className="text-gray-500 truncate max-w-[150px]">{ticket.subject}</p>
                                            </td>
                                            <td className="px-6 py-4">{ticket.company?.name || 'N/A'}</td>
                                            <td className="px-6 py-4">
                                                <PriorityBadge priority={ticket.priority} />
                                            </td>
                                            <td className="px-6 py-4 text-gray-500">
                                                {ticket.created_at ? formatDistanceToNow(new Date(ticket.created_at), { addSuffix: true }) : 'N/A'}
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan={4} className="px-6 py-8 text-center text-gray-400">
                                                No urgent tickets found. Good job!
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Task Lists Column */}
                    <div className="space-y-6">
                        {/* Current Work (In Progress) */}
                        <div className="bg-white border rounded-lg shadow-sm p-6 space-y-4">
                            <h3 className="font-semibold text-lg flex items-center gap-2 text-blue-600">
                                <Clock className="w-5 h-5" />
                                Current Work (In Progress)
                            </h3>
                            <div className="space-y-4">
                                {inProgressTickets.length > 0 ? inProgressTickets.map((ticket) => (
                                    <div key={ticket.id} className="flex items-center justify-between p-4 border rounded-lg hover:border-blue-300 transition-colors bg-blue-50/50">
                                        <div className="space-y-1 min-w-0 flex-1">
                                            <div className="flex items-center gap-2">
                                                <Link href={resolveUrl(`/tickets/${ticket.id}`)} className="font-bold hover:underline">#{ticket.ticket_number}</Link>
                                                <PriorityBadge priority={ticket.priority} />
                                            </div>
                                            <p className="font-medium text-gray-900 break-words">{ticket.subject}</p>
                                            <p className="text-sm text-gray-500 truncate">{ticket.company?.name}</p>
                                        </div>
                                        <Link href={resolveUrl(`/tickets/${ticket.id}`)}>
                                            <Button variant="outline" size="sm">
                                                View
                                            </Button>
                                        </Link>
                                    </div>
                                )) : (
                                    <div className="text-center py-6 text-gray-400 text-sm italic">
                                        No tickets currently in progress. Pick one from the list below!
                                    </div>
                                )}
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
