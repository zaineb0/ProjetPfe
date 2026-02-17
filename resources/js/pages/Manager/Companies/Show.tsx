import { Head, Link, usePage } from '@inertiajs/react';
import { SharedData } from '@/types';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
    Building, Users, FileText, CheckCircle, Clock,
    ArrowLeft, MessageSquare, AlertTriangle, PlusCircle, History
} from 'lucide-react';

interface User {
    id: number;
    name: string;
    email: string;
}

interface Ticket {
    id: number;
    ticket_number: string;
    title: string;
    status: string;
    priority: string;
    created_at: string;
    category?: { name: string };
    assigned_to?: { name: string };
    creator: { name: string };
}

interface Company {
    id: number;
    name: string;
    email: string;
    phone?: string;
    address?: string;
    is_active: boolean;
    users?: User[];
}

interface Props {
    company: Company;
    tickets: {
        data: Ticket[];
        links: any[];
    };
}

export default function CompaniesShow({ company, tickets }: Props) {
    const { auth } = usePage<SharedData>().props;
    const isManager = auth.user.role === 'manager';

    const breadcrumbs = isManager ? [
        { title: 'Manager Dashboard', href: '/manager/dashboard' },
        { title: 'Companies', href: '/manager/companies' },
        { title: company.name, href: `/manager/companies/${company.id}` },
    ] : [
        { title: 'Dashboard', href: '/dashboard' },
        { title: company.name, href: `/manager/companies/${company.id}` },
    ];

    const getStatusColor = (status: string) => {
        switch (status.toLowerCase()) {
            case 'open': return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'in_progress': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'resolved': return 'bg-green-100 text-green-800 border-green-200';
            case 'closed': return 'bg-gray-100 text-gray-800 border-gray-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Company: ${company.name}`} />

            <div className="p-6 space-y-6">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <Link href="/manager/companies" className="flex items-center text-muted-foreground hover:text-foreground mb-2 transition-colors">
                            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Companies
                        </Link>
                        <h1 className="text-3xl font-bold tracking-tight">{company.name}</h1>
                        <p className="text-muted-foreground flex items-center gap-2 mt-1">
                            <Building className="w-4 h-4" /> Organization Profile
                            <span className="mx-2">•</span>
                            <span className={company.is_active ? 'text-green-600' : 'text-red-500'}>
                                {company.is_active ? 'Active' : 'Inactive'}
                            </span>
                        </p>
                    </div>
                    {isManager && (
                        <div className="flex gap-2">
                            <Link href={`/manager/clients/create?company_id=${company.id}`}>
                                <Button>
                                    <PlusCircle className="mr-2 h-4 w-4" />
                                    Add Client
                                </Button>
                            </Link>
                            <Link href={`/manager/companies/${company.id}/edit`}>
                                <Button variant="outline">Edit Company</Button>
                            </Link>
                        </div>
                    )}
                </div>

                {/* Info Cards */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Contact Email</CardTitle>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-sm font-medium truncate" title={company.email}>{company.email}</div>
                            <p className="text-xs text-muted-foreground mt-1">
                                Primary communication channel
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Location</CardTitle>
                            <Building className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-sm font-medium truncate">{company.address || 'Not specified'}</div>
                            <p className="text-xs text-muted-foreground mt-1">Registered address</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Associated Users</CardTitle>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{company.users?.length || 0}</div>
                            <p className="text-xs text-muted-foreground mt-1">Active client accounts</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Tickets</CardTitle>
                            <FileText className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{tickets.data.length}</div>
                            <p className="text-xs text-muted-foreground mt-1">Lifecycle total</p>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid gap-4 md:grid-cols-7">
                    {/* Tickets List */}
                    <Card className="md:col-span-4">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <MessageSquare className="w-5 h-5 text-blue-500" />
                                Support History
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {tickets.data.length > 0 ? (
                                    tickets.data.map((ticket) => (
                                        <div key={ticket.id} className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors">
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs font-mono text-muted-foreground">{ticket.ticket_number}</span>
                                                    <Badge variant="outline" className={getStatusColor(ticket.status)}>
                                                        {ticket.status.replace('_', ' ')}
                                                    </Badge>
                                                </div>
                                                <h4 className="font-semibold leading-none">{ticket.title}</h4>
                                                <p className="text-xs text-muted-foreground">
                                                    Created by {ticket.creator.name} • {new Date(ticket.created_at).toLocaleDateString()}
                                                </p>
                                            </div>
                                            <Link href={`/tickets/${ticket.id}`}>
                                                <Button variant="ghost" size="sm">View</Button>
                                            </Link>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-10 text-muted-foreground border-2 border-dashed rounded-lg">
                                        No tickets found for this organization.
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Users List */}
                    <Card className="md:col-span-3">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Users className="w-5 h-5 text-orange-500" />
                                Associated Clients
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {company.users && company.users.length > 0 ? (
                                    company.users.map((user) => (
                                        <div key={user.id} className="flex items-center justify-between p-3 rounded-lg border bg-card">
                                            <div className="space-y-1 overflow-hidden">
                                                <div className="font-medium truncate">{user.name}</div>
                                                <div className="text-xs text-muted-foreground truncate flex items-center gap-1">
                                                    <FileText className="w-3 h-3" /> {user.email}
                                                </div>
                                            </div>
                                            {isManager ? (
                                                <Link href={`/manager/clients/${user.id}`}>
                                                    <Button variant="ghost" size="icon">
                                                        <ArrowLeft className="w-4 h-4 rotate-180" />
                                                    </Button>
                                                </Link>
                                            ) : (
                                                <div className="w-9 h-9 flex items-center justify-center text-muted-foreground">
                                                    <Users className="w-4 h-4" />
                                                </div>
                                            )}
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-8 text-muted-foreground border-2 border-dashed rounded-lg bg-gray-50/50">
                                        No users registered for this organization.
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
