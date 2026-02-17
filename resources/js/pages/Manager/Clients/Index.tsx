import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Briefcase, FileText, Clock, AlertTriangle, PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Client {
    id: number;
    name: string;
    tickets_count: number;
    open_tickets: number;
    avg_resolution_time: number;
    top_category?: { name: string; count: number };
}

interface ClientsIndexProps {
    clients: Client[];
}

export default function ClientsIndex({ clients }: ClientsIndexProps) {
    const breadcrumbs = [
        { title: 'Manager Dashboard', href: '/manager/dashboard' },
        { title: 'Clients', href: '/manager/clients' },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Client Management" />

            <div className="p-6 space-y-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold">Client Management</h1>
                        <p className="text-muted-foreground">Overview of client satisfaction and ticket volume.</p>
                    </div>
                    <Link href="/manager/clients/create">
                        <Button className="flex items-center gap-2">
                            <PlusCircle className="w-4 h-4" />
                            Add Client
                        </Button>
                    </Link>
                </div>

                <div className="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-xl shadow-sm overflow-hidden">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-50 dark:bg-gray-700 text-gray-500 dark:text-gray-400 font-medium border-b dark:border-gray-700">
                            <tr>
                                <th className="px-6 py-4">Client Name</th>
                                <th className="px-6 py-4 text-center">Total Tickets</th>
                                <th className="px-6 py-4 text-center">Open Tickets</th>
                                <th className="px-6 py-4 text-center">Avg. Res. Time</th>
                                <th className="px-6 py-4">Top Issue Type</th>
                                <th className="px-6 py-4">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y dark:divide-gray-700 text-gray-600 dark:text-gray-300">
                            {clients.map((client) => (
                                <tr key={client.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                    <td className="px-6 py-4 font-bold text-gray-900 dark:text-white">{client.name}</td>
                                    <td className="px-6 py-4 text-center">{client.tickets_count}</td>
                                    <td className="px-6 py-4 text-center">
                                        <span className={client.open_tickets > 5 ? 'text-red-600 dark:text-red-400 font-bold' : ''}>
                                            {client.open_tickets}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-center">{Math.round(client.avg_resolution_time)}h</td>
                                    <td className="px-6 py-4">
                                        {client.top_category ? (
                                            <div className="flex items-center gap-1">
                                                <FileText className="w-3 h-3 text-blue-500" />
                                                {client.top_category.name}
                                            </div>
                                        ) : 'N/A'}
                                    </td>
                                    <td className="px-6 py-4">
                                        <Link href={`/manager/clients/${client.id}`}>
                                            <Button variant="outline" size="sm">View</Button>
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}
