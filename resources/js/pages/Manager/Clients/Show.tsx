import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
    User, Mail, Phone, Building, Briefcase,
    MessageSquare, CheckCircle, Clock, Search, ArrowLeft
} from 'lucide-react';

interface Ticket {
    id: number;
    ticket_number: string;
    subject: string;
    status: string;
    priority: string;
    created_at: string;
    category?: { name: string };
    assigned_to?: { name: string };
}

interface Client {
    id: number;
    name: string;
    email: string;
    phone?: string;
    is_active: boolean;
    company?: { name: string };
    created_at: string;
}

interface Stats {
    total_tickets: number;
    open_tickets: number;
    resolved_tickets: number;
}

interface PaginationLinks {
    url: string | null;
    label: string;
    active: boolean;
}

interface Props {
    client: Client;
    tickets: {
        data: Ticket[];
        links: PaginationLinks[];
        current_page: number;
        last_page: number;
        total: number;
    };
    stats: Stats;
}

export default function ClientShow({ client, tickets, stats }: Props) {
    const breadcrumbs = [
        { title: 'Manager Dashboard', href: '/manager/dashboard' },
        { title: 'Clients', href: '/manager/clients' },
        { title: client.name, href: `/manager/clients/${client.id}` },
    ];

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'open': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
            case 'in_progress': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300';
            case 'resolved': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
            case 'closed': return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Client: ${client.name}`} />

            <div className="p-6 space-y-6">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <Link href="/manager/clients" className="flex items-center text-muted-foreground hover:text-foreground mb-2 transition-colors">
                            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Clients
                        </Link>
                        <h1 className="text-3xl font-bold tracking-tight">{client.name}</h1>
                        <p className="text-muted-foreground flex items-center gap-2 mt-1">
                            <Building className="w-4 h-4" /> {client.company?.name || 'No Company'}
                            <span className="mx-2">•</span>
                            <span className={client.is_active ? 'text-green-600' : 'text-red-500'}>
                                {client.is_active ? 'Active Account' : 'Inactive Account'}
                            </span>
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Link href={`/manager/clients/${client.id}/edit`}>
                            <Button variant="outline">Edit Profile</Button>
                        </Link>
                    </div>
                </div>

                {/* Info Cards */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Tickets</CardTitle>
                            <Briefcase className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.total_tickets}</div>
                            <p className="text-xs text-muted-foreground">Lifetime tickets</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Open Issues</CardTitle>
                            <Clock className="h-4 w-4 text-orange-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.open_tickets}</div>
                            <p className="text-xs text-muted-foreground">Pending resolution</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Resolved</CardTitle>
                            <CheckCircle className="h-4 w-4 text-green-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.resolved_tickets}</div>
                            <p className="text-xs text-muted-foreground">Successfully closed</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Contact</CardTitle>
                            <Mail className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-sm font-medium truncate" title={client.email}>{client.email}</div>
                            <p className="text-xs text-muted-foreground mt-1">
                                {client.phone || 'No phone number'}
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Ticket History (Proof) */}
                <Card className="overflow-hidden">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <MessageSquare className="w-5 h-5" />
                            Ticket History
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-gray-50 dark:bg-gray-800/50 text-gray-500 font-medium">
                                    <tr>
                                        <th className="px-6 py-3">Reference</th>
                                        <th className="px-6 py-3">Subject</th>
                                        <th className="px-6 py-3">Category</th>
                                        <th className="px-6 py-3">Status</th>
                                        <th className="px-6 py-3">Created</th>
                                        <th className="px-6 py-3 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y dark:divide-gray-700">
                                    {tickets.data.length > 0 ? (
                                        tickets.data.map((ticket) => (
                                            <tr key={ticket.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                                <td className="px-6 py-4 font-mono font-medium">{ticket.ticket_number}</td>
                                                <td className="px-6 py-4 font-medium text-gray-900 dark:text-gray-100">
                                                    {ticket.subject}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <Badge variant="outline">{ticket.category?.name || 'Uncategorized'}</Badge>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(ticket.status)}`}>
                                                        {ticket.status.replace('_', ' ').toUpperCase()}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-muted-foreground">
                                                    {new Date(ticket.created_at).toLocaleDateString()}
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <Link href={`/tickets/${ticket.id}`}>
                                                        <Button size="sm" variant="ghost">View Thread</Button>
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                                                No ticket history found for this client.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                        {/* Pagination would go here */}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
