import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import {
    Users,
    Clock,
    CheckCircle2,
    TrendingUp,
    Mail,
    Shield,
    Settings,
    ArrowLeft,
    Power,
    Ticket as TicketIcon,
    AlertCircle
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';

interface Ticket {
    id: number;
    ticket_number: string;
    subject: string;
    status: string;
    priority: string;
    created_at: string;
    company?: { name: string };
    category?: { name: string };
}

interface Technician {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    is_active: boolean;
    avg_resolution_time: number;
    resolution_rate: number;
    active_tickets: number;
    total_tickets: number;
    open_tickets: number;
    in_progress_tickets: number;
    resolved_tickets: number;
    closed_tickets: number;
}

interface Props {
    technician: Technician;
    recentTickets: Ticket[];
}

export default function TechnicianShow({ technician, recentTickets }: Props) {
    const [isEditing, setIsEditing] = useState(false);
    const { data, setData, patch, processing, errors } = useForm({
        name: technician.name as string,
        email: technician.email as string,
    });

    const { post: postToggle } = useForm();

    const breadcrumbs = [
        { title: 'Manager Dashboard', href: '/manager/dashboard' },
        { title: 'Team Management', href: '/manager/team' },
        { title: technician.name, href: '#' },
    ];

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        patch(`/manager/team/${technician.id}`, {
            onSuccess: () => setIsEditing(false),
        });
    };

    const handleToggleStatus = () => {
        if (confirm(`Are you sure you want to ${technician.is_active ? 'deactivate' : 'activate'} this account?`)) {
            postToggle(`/manager/team/${technician.id}/toggle`);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Manage ${technician.name}`} />

            <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
                {/* Back Link */}
                <Link href="/manager/team" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors group">
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    Back to Team
                </Link>

                <div className="grid gap-8 lg:grid-cols-3">
                    {/* Left Column: Profile & Edit */}
                    <div className="space-y-6">
                        <Card className="overflow-hidden border-2">
                            <div className="h-24 bg-gradient-to-r from-blue-600 to-indigo-700" />
                            <CardContent className="relative pt-0 px-6 pb-6">
                                <div className="flex flex-col items-center -mt-12 space-y-4">
                                    <div className="relative">
                                        <Avatar className="h-24 w-24 ring-4 ring-white shadow-xl">
                                            <AvatarImage src={technician.avatar} />
                                            <AvatarFallback className="text-2xl bg-zinc-100 text-zinc-900 border-2 border-white">{technician.name.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <div className={`absolute bottom-1 right-1 h-5 w-5 rounded-full border-4 border-white ${technician.is_active ? 'bg-green-500' : 'bg-red-500'}`} title={technician.is_active ? 'Active' : 'Inactive'} />
                                    </div>

                                    <div className="text-center">
                                        <h2 className="text-2xl font-bold">{technician.name}</h2>
                                        <p className="text-sm text-muted-foreground flex items-center justify-center gap-1.5">
                                            <Mail className="w-3.5 h-3.5" /> {technician.email}
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap justify-center gap-2 pt-2">
                                        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                                            Technician
                                        </Badge>
                                        <Badge variant={technician.is_active ? 'secondary' : 'destructive'}>
                                            {technician.is_active ? 'Account Active' : 'Account Disabled'}
                                        </Badge>
                                    </div>
                                </div>

                                <div className="mt-8 space-y-3">
                                    <Button
                                        variant={isEditing ? 'ghost' : 'outline'}
                                        className="w-full justify-start gap-2 h-11"
                                        onClick={() => setIsEditing(!isEditing)}
                                    >
                                        <Settings className="w-4 h-4" />
                                        {isEditing ? 'Cancel Editing' : 'Edit Account Details'}
                                    </Button>
                                    <Button
                                        variant={technician.is_active ? 'destructive' : 'default'}
                                        className="w-full justify-start gap-2 h-11"
                                        onClick={handleToggleStatus}
                                    >
                                        <Power className="w-4 h-4" />
                                        {technician.is_active ? 'Deactivate Technician' : 'Activate Technician'}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>

                        {isEditing && (
                            <Card className="border-2 border-blue-200 bg-blue-50/10">
                                <CardHeader>
                                    <CardTitle className="text-lg">Update Profile</CardTitle>
                                    <CardDescription>Modify technician account information.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <form onSubmit={handleSubmit} className="space-y-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="name">Full Name</Label>
                                            <Input
                                                id="name"
                                                value={data.name}
                                                onChange={e => setData('name', e.target.value)}
                                                placeholder="Name"
                                            />
                                            {errors.name && <p className="text-xs text-red-600 font-medium">{errors.name}</p>}
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="email">Email Address</Label>
                                            <Input
                                                id="email"
                                                type="email"
                                                value={data.email}
                                                onChange={e => setData('email', e.target.value)}
                                                placeholder="email@example.com"
                                            />
                                            {errors.email && <p className="text-xs text-red-600 font-medium">{errors.email}</p>}
                                        </div>
                                        <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={processing}>
                                            {processing ? 'Saving...' : 'Save Changes'}
                                        </Button>
                                    </form>
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    {/* Middle Column: Performance Stats */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Stats Overview */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <Card className="text-center p-6 border-2 hover:border-blue-500/50 transition-colors">
                                <div className="text-muted-foreground uppercase text-[10px] font-bold tracking-widest mb-1 items-center flex justify-center gap-1">
                                    <Clock className="w-3 h-3" /> Avg Resolution
                                </div>
                                <div className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
                                    {Math.round(technician.avg_resolution_time)}h
                                </div>
                            </Card>
                            <Card className="text-center p-6 border-2 hover:border-green-500/50 transition-colors">
                                <div className="text-muted-foreground uppercase text-[10px] font-bold tracking-widest mb-1 items-center flex justify-center gap-1">
                                    <TrendingUp className="w-3 h-3" /> Res. Rate
                                </div>
                                <div className="text-2xl font-bold text-green-600">
                                    {technician.resolution_rate}%
                                </div>
                            </Card>
                            <Card className="text-center p-6 border-2 hover:border-orange-500/50 transition-colors">
                                <div className="text-muted-foreground uppercase text-[10px] font-bold tracking-widest mb-1 items-center flex justify-center gap-1">
                                    <AlertCircle className="w-3 h-3" /> Active
                                </div>
                                <div className="text-2xl font-bold text-orange-600">
                                    {technician.active_tickets}
                                </div>
                            </Card>
                            <Card className="text-center p-6 border-2 hover:border-purple-500/50 transition-colors">
                                <div className="text-muted-foreground uppercase text-[10px] font-bold tracking-widest mb-1 items-center flex justify-center gap-1">
                                    <CheckCircle2 className="w-3 h-3" /> Total
                                </div>
                                <div className="text-2xl font-bold text-purple-600">
                                    {technician.total_tickets}
                                </div>
                            </Card>
                        </div>

                        {/* Recent Activity Table */}
                        <Card className="border-2">
                            <CardHeader className="flex flex-row items-center justify-between">
                                <div>
                                    <CardTitle className="flex items-center gap-2">
                                        <TicketIcon className="w-5 h-5 text-blue-500" />
                                        Recent Tickets
                                    </CardTitle>
                                    <CardDescription>Last assignments for this technician.</CardDescription>
                                </div>
                            </CardHeader>
                            <CardContent className="p-0">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm text-left">
                                        <thead className="bg-zinc-50 dark:bg-zinc-900 border-y">
                                            <tr>
                                                <th className="px-6 py-4 font-bold text-zinc-500 uppercase text-[10px]">Reference</th>
                                                <th className="px-6 py-4 font-bold text-zinc-500 uppercase text-[10px]">Subject</th>
                                                <th className="px-6 py-4 font-bold text-zinc-500 uppercase text-[10px]">Status</th>
                                                <th className="px-6 py-4 font-bold text-zinc-500 uppercase text-[10px]">Client</th>
                                                <th className="px-6 py-4 font-bold text-zinc-500 uppercase text-[10px] text-right">Age</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y dark:divide-gray-700 dark:text-gray-300">
                                            {recentTickets.length > 0 ? recentTickets.map((ticket) => (
                                                <tr key={ticket.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/50 transition-colors">
                                                    <td className="px-6 py-4">
                                                        <Link href={`/tickets/${ticket.id}`} className="font-bold text-blue-600 dark:text-blue-400 hover:underline">
                                                            #{ticket.ticket_number}
                                                        </Link>
                                                    </td>
                                                    <td className="px-6 py-4 font-medium max-w-[200px] truncate">{ticket.subject}</td>
                                                    <td className="px-6 py-4">
                                                        <Badge
                                                            variant="secondary"
                                                            className={`uppercase text-[10px] font-bold px-2 py-0.5 rounded-md
                                                                ${ticket.status === 'resolved' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                                                                    ticket.status === 'in_progress' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                                                                        'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-400'}`}
                                                        >
                                                            {ticket.status.replace('_', ' ')}
                                                        </Badge>
                                                    </td>
                                                    <td className="px-6 py-4 text-zinc-500 dark:text-zinc-400">{ticket.company?.name || 'N/A'}</td>
                                                    <td className="px-6 py-4 text-right text-zinc-400 dark:text-zinc-500">
                                                        {formatDistanceToNow(new Date(ticket.created_at), { addSuffix: true })}
                                                    </td>
                                                </tr>
                                            )) : (
                                                <tr>
                                                    <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground italic">
                                                        No tickets assigned yet.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
