import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types';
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

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
];

interface DashboardProps {
    stats: {
        total: number;
        open: number;
        in_progress: number;
        critical: number;
    };
    ticketsByStatus: Array<{ status: string; count: number }>;
    ticketsByPriority: Array<{ priority: string; count: number }>;
    ticketsByCategory: Array<{ name: string; count: number }>;
    ticketsOverTime: Array<{ date: string; count: number }>;
    recentTickets: any[];
    avgResolutionTime: number;
}

export default function Dashboard({
    stats,
    ticketsByStatus,
    ticketsByPriority,
    ticketsByCategory,
    ticketsOverTime,
    recentTickets,
    avgResolutionTime,
}: DashboardProps) {
    // Chart Data Status
    const statusData = {
        labels: ticketsByStatus.map((s) => s.status),
        datasets: [
            {
                data: ticketsByStatus.map((s) => s.count),
                backgroundColor: [
                    '#3b82f6', // blue (open)
                    '#f97316', // orange (in_progress)
                    '#ef4444', // red (pending)
                    '#22c55e', // green (resolved)
                    '#6b7280', // grey (closed)
                ],
            },
        ],
    };

    // Chart Data Priority
    const priorityData = {
        labels: ticketsByPriority.map((s) => s.priority),
        datasets: [
            {
                label: 'Tickets',
                data: ticketsByPriority.map((s) => s.count),
                backgroundColor: [
                    '#6b7280', // low
                    '#3b82f6', // normal
                    '#f97316', // high
                    '#ef4444', // critical
                ],
            },
        ],
    };

    // Chart Data Line (30 days)
    const lineData = {
        labels: ticketsOverTime.map((d) => d.date),
        datasets: [
            {
                label: 'Nouveaux Tickets',
                data: ticketsOverTime.map((d) => d.count),
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                tension: 0.3,
                fill: true,
            },
        ],
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="p-4 md:p-6 flex flex-col gap-6">
                <div>
                    <h2 className="text-2xl font-bold">Tableau de Bord</h2>
                    <p className="text-zinc-500 dark:text-zinc-400">Aperçu de l'activité du support</p>
                </div>

                {/* Stat Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm transition-all hover:shadow-md">
                        <div className="flex items-center gap-3 mb-2">
                            <span className="text-2xl p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">🎫</span>
                            <h3 className="text-sm font-medium text-zinc-500 uppercase tracking-wider">Total Tickets</h3>
                        </div>
                        <p className="text-3xl font-bold">{stats.total}</p>
                    </div>
                    <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm transition-all hover:shadow-md">
                        <div className="flex items-center gap-3 mb-2">
                            <span className="text-2xl p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">🔓</span>
                            <h3 className="text-sm font-medium text-zinc-500 uppercase tracking-wider">Ouverts</h3>
                        </div>
                        <p className="text-3xl font-bold text-blue-600">{stats.open}</p>
                    </div>
                    <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm transition-all hover:shadow-md">
                        <div className="flex items-center gap-3 mb-2">
                            <span className="text-2xl p-2 bg-orange-50 dark:bg-orange-900/20 rounded-lg">⏳</span>
                            <h3 className="text-sm font-medium text-zinc-500 uppercase tracking-wider">En cours</h3>
                        </div>
                        <p className="text-3xl font-bold text-orange-500">{stats.in_progress}</p>
                    </div>
                    <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm transition-all hover:shadow-md">
                        <div className="flex items-center gap-3 mb-2">
                            <span className="text-2xl p-2 bg-red-50 dark:bg-red-900/20 rounded-lg">🚨</span>
                            <h3 className="text-sm font-medium text-zinc-500 uppercase tracking-wider">Critiques</h3>
                        </div>
                        <p className="text-3xl font-bold text-red-600">{stats.critical}</p>
                    </div>
                </div>

                {/* Charts Area */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-semibold">Tickets par Statut</h3>
                        </div>
                        <div className="h-64 flex justify-center">
                            <Doughnut
                                data={statusData}
                                options={{
                                    maintainAspectRatio: false,
                                    plugins: {
                                        legend: {
                                            position: 'bottom',
                                        }
                                    }
                                }}
                            />
                        </div>
                    </div>
                    <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-semibold">Tickets par Priorité</h3>
                        </div>
                        <div className="h-64">
                            <Bar
                                data={priorityData}
                                options={{
                                    maintainAspectRatio: false,
                                    plugins: {
                                        legend: {
                                            display: false
                                        }
                                    }
                                }}
                            />
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-semibold">Évolution sur 30 jours</h3>
                    </div>
                    <div className="h-80">
                        <Line
                            data={lineData}
                            options={{
                                maintainAspectRatio: false,
                                scales: {
                                    y: {
                                        beginAtZero: true,
                                        ticks: {
                                            stepSize: 1
                                        }
                                    }
                                }
                            }}
                        />
                    </div>
                </div>

                {/* Recent Tickets Table */}
                <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden mb-6">
                    <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <h3 className="text-lg font-semibold">Tickets Récents</h3>
                        <div className="bg-zinc-100 dark:bg-zinc-800 px-4 py-2 rounded-lg">
                            <span className="text-sm text-zinc-500">Temps moyen de résolution: </span>
                            <span className="font-bold text-zinc-900 dark:text-zinc-100">{avgResolutionTime}h</span>
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-zinc-50 dark:bg-zinc-800/50 text-xs uppercase text-zinc-500 font-bold">
                                <tr>
                                    <th className="px-6 py-4">Numéro</th>
                                    <th className="px-6 py-4">Sujet</th>
                                    <th className="px-6 py-4">Statut</th>
                                    <th className="px-6 py-4">Priorité</th>
                                    <th className="px-6 py-4">Date</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 text-sm">
                                {recentTickets.length > 0 ? (
                                    recentTickets.map((ticket) => (
                                        <tr key={ticket.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                                            <td className="px-6 py-4 font-mono font-medium">{ticket.ticket_number}</td>
                                            <td className="px-6 py-4">
                                                <Link href={`/tickets/${ticket.id}`} className="font-medium hover:text-blue-600 transition-colors line-clamp-1">
                                                    {ticket.subject}
                                                </Link>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${ticket.status === 'open' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' :
                                                        ticket.status === 'in_progress' ? 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400' :
                                                            ticket.status === 'resolved' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' :
                                                                ticket.status === 'pending' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' :
                                                                    'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-400'
                                                    }`}>
                                                    {ticket.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${ticket.priority === 'critical' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' :
                                                        ticket.priority === 'high' ? 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400' :
                                                            ticket.priority === 'normal' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' :
                                                                'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-400'
                                                    }`}>
                                                    {ticket.priority}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-zinc-500 whitespace-nowrap">
                                                {new Date(ticket.created_at).toLocaleDateString(undefined, {
                                                    day: '2-digit',
                                                    month: 'short',
                                                    year: 'numeric'
                                                })}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-10 text-center text-zinc-500">
                                            Aucun ticket récent trouvé.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    {recentTickets.length > 0 && (
                        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-800/30 text-center">
                            <Link href="/tickets" className="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300">
                                Voir tous les tickets →
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
