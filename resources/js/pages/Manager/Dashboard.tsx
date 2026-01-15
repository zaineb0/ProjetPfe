import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { ChartContainer } from '@/components/dashboard/chart-container';
import {
    Users,
    CheckCircle2,
    Clock,
    AlertTriangle,
    BarChart3,
    FileText,
    TrendingUp,
    Briefcase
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
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { PeriodSelector } from '@/components/dashboard/period-selector';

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
        total_tickets: number;
        open_tickets: number;
        in_progress_tickets: number;
        closed_tickets: number;
        created_today: number;
        created_this_week: number;
        resolved_this_month: number;
        avg_resolution_time: number;
        resolution_rate: number;
        overdue_count: number;
        sla_compliance: number;
    };
    clientStats: any[];
    categoryStats: any[];
    technicianStats: any[];
    processingTimeStats: any[];
    overdueTickets: any[];
    trends: {
        labels: string[];
        created: number[];
        resolved: number[];
        overdue: number[];
    };
    alerts: any[];
    currentPeriod: number;
}

export default function ManagerDashboard({
    stats,
    clientStats,
    categoryStats,
    technicianStats,
    processingTimeStats,
    overdueTickets,
    trends,
    alerts,
    currentPeriod
}: DashboardProps) {
    const breadcrumbs = [
        { title: 'Manager Dashboard', href: '/manager/dashboard' },
    ];

    const categoryData = {
        labels: categoryStats.map(c => c.name),
        datasets: [{
            data: categoryStats.map(c => c.total),
            backgroundColor: [
                'rgba(59, 130, 246, 0.6)',
                'rgba(168, 85, 247, 0.6)',
                'rgba(236, 72, 153, 0.6)',
                'rgba(249, 115, 22, 0.6)',
                'rgba(34, 197, 94, 0.6)',
            ],
            borderWidth: 1,
        }],
    };

    const clientData = {
        labels: clientStats.map(c => c.name),
        datasets: [{
            label: 'Total Tickets',
            data: clientStats.map(c => c.total),
            backgroundColor: 'rgba(59, 130, 246, 0.6)',
        }],
    };

    const trendData = {
        labels: trends.labels,
        datasets: [
            {
                label: 'Created',
                data: trends.created,
                borderColor: 'rgb(59, 130, 246)',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                fill: true,
                tension: 0.4,
            },
            {
                label: 'Resolved',
                data: trends.resolved,
                borderColor: 'rgb(34, 197, 94)',
                backgroundColor: 'rgba(34, 197, 94, 0.1)',
                fill: true,
                tension: 0.4,
            },
        ],
    };

    const processingData = {
        labels: processingTimeStats.map(p => p.priority.toUpperCase()),
        datasets: [{
            label: 'Avg. Resolution Time (Hours)',
            data: processingTimeStats.map(p => p.avg_time),
            backgroundColor: [
                'rgba(148, 163, 184, 0.6)',
                'rgba(59, 130, 246, 0.6)',
                'rgba(249, 115, 22, 0.6)',
                'rgba(239, 68, 68, 0.6)',
            ],
        }],
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Manager Dashboard" />

            <div className="p-6 space-y-8 max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Managerial Overview</h1>
                        <p className="text-muted-foreground mt-1 text-lg">Monitoring team performance and client health.</p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <PeriodSelector currentPeriod={currentPeriod} />
                        <Button variant="outline" className="gap-2" onClick={() => window.location.reload()}>
                            Refresh
                        </Button>
                        <div className="flex gap-2">
                            <a href="/manager/export/excel" className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-3 gap-2">
                                <BarChart3 className="w-4 h-4" /> Excel
                            </a>
                            <a href="/manager/export/pdf" className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-3 gap-2">
                                <FileText className="w-4 h-4" /> PDF
                            </a>
                        </div>
                    </div>
                </div>

                {/* Dashboard summary stats */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8">
                    <StatCard title="Total Tickets" value={stats.total_tickets} icon={BarChart3} description={`In last ${currentPeriod} days`} />
                    <StatCard title="Open" value={stats.open_tickets} icon={Users} iconClassName="text-blue-500" />
                    <StatCard title="In Progress" value={stats.in_progress_tickets} icon={Clock} iconClassName="text-orange-500" />
                    <StatCard title="Resolved" value={stats.resolved_this_month} icon={CheckCircle2} iconClassName="text-green-500" />
                    <StatCard title="Today" value={stats.created_today} icon={TrendingUp} iconClassName="text-indigo-500" description="New tickets" />
                    <StatCard title="This Week" value={stats.created_this_week} icon={FileText} iconClassName="text-cyan-500" />
                    <StatCard
                        title="SLA Compliance"
                        value={`${stats.sla_compliance}%`}
                        icon={CheckCircle2}
                        iconClassName={stats.sla_compliance > 90 ? "text-green-500" : "text-yellow-500"}
                    />
                    <StatCard
                        title="Overdue"
                        value={stats.overdue_count}
                        icon={AlertTriangle}
                        iconClassName="text-red-500"
                        className={stats.overdue_count > 0 ? "border-red-200 bg-red-50/50" : ""}
                    />
                </div>

                {/* Alerts Section */}
                {alerts.length > 0 && (
                    <div className="grid gap-4 md:grid-cols-1 overflow-hidden">
                        {alerts.map((alert, index) => (
                            <div key={index} className={`flex items-center gap-4 p-4 border rounded-lg ${alert.severity === 'high' ? 'bg-red-50 border-red-200 text-red-800' : 'bg-yellow-50 border-yellow-200 text-yellow-800'}`}>
                                <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                                <div className="flex-1">
                                    <p className="font-semibold">{alert.message}</p>
                                </div>
                                {alert.ticket_id && (
                                    <Link href={`/tickets/${alert.ticket_id}`}>
                                        <Button variant="ghost" size="sm" className="hover:bg-black/5">View Ticket</Button>
                                    </Link>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                {/* Main Trends and Distribution */}
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
                    <ChartContainer title="30-Day Activity Trends" className="lg:col-span-4">
                        <Line data={trendData} options={{
                            maintainAspectRatio: false,
                            plugins: { legend: { position: 'top' } },
                            scales: { y: { beginAtZero: true } }
                        }} />
                    </ChartContainer>
                    <ChartContainer title="Incident Distribution" className="lg:col-span-3">
                        <Doughnut data={categoryData} options={{ maintainAspectRatio: false }} />
                    </ChartContainer>
                </div>

                {/* Secondary data tables */}
                <div className="grid gap-6 md:grid-cols-2">
                    <div className="bg-white border rounded-xl overflow-hidden shadow-sm">
                        <div className="px-6 py-4 border-b text-gray-900">
                            <h3 className="font-bold flex items-center gap-2">
                                <Briefcase className="w-5 h-5 text-indigo-500" /> Top Clients by Volume
                            </h3>
                        </div>
                        <div className="p-6">
                            <Bar data={clientData} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 border border-red-100 dark:border-red-900/30 rounded-xl overflow-hidden shadow-sm">
                        <div className="px-6 py-4 border-b bg-red-50/30 dark:bg-red-900/10 text-red-900 dark:text-red-400">
                            <h3 className="font-bold flex items-center gap-2 font-poppins">
                                <AlertTriangle className="w-5 h-5 text-red-500" /> Overdue Critical Tickets
                            </h3>
                        </div>
                        <div className="p-0 overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-gray-50/50 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400">
                                    <tr>
                                        <th className="px-6 py-3 text-left">Ref</th>
                                        <th className="px-6 py-3 text-left">Client</th>
                                        <th className="px-6 py-3 text-left">Owner</th>
                                        <th className="px-6 py-3 text-right">Age</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y dark:divide-gray-700 dark:text-gray-300">
                                    {overdueTickets.length > 0 ? overdueTickets.map((ticket) => (
                                        <tr key={ticket.id} className="border-t hover:bg-red-50/20 dark:hover:bg-red-900/20 dark:border-gray-700">
                                            <td className="px-6 py-3">
                                                <Link href={`/tickets/${ticket.id}`} className="font-bold text-blue-600 dark:text-blue-400">
                                                    #{ticket.ticket_number}
                                                </Link>
                                            </td>
                                            <td className="px-6 py-3 truncate max-w-[120px]">{ticket.company?.name}</td>
                                            <td className="px-6 py-3">{ticket.assigned_to?.name || 'Unassigned'}</td>
                                            <td className="px-6 py-3 text-right text-red-600 dark:text-red-400 font-bold">
                                                {Math.ceil((new Date().getTime() - new Date(ticket.created_at).getTime()) / (1000 * 60 * 60 * 24))}d
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan={4} className="px-6 py-10 text-center text-gray-400">Excellent! No overdue tickets.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
