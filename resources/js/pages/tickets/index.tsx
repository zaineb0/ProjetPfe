import { useState, useCallback } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Category, Ticket } from '@/types/ticket';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { BreadcrumbItem, SharedData } from '@/types';
import { useDebouncedCallback } from 'use-debounce';
import {
    FileSpreadsheet,
    FileText,
    Plus,
    Search,
    Trash2,
    Eye,
    Pencil,
    Filter,
    ChevronLeft,
    ChevronRight,
    Loader2
} from 'lucide-react';
import toast from 'react-hot-toast';
import { formatRelativeTime } from '@/utils/time';
import { resolveUrl } from '@/lib/utils';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'My Tickets',
        href: '/tickets',
    },
];

interface Props {
    tickets: {
        data: Ticket[];
        current_page: number;
        last_page: number;
        total: number;
        from: number | null;
        to: number | null;
        links: any[];
    };
    filters: {
        search?: string;
        status?: string;
        priority?: string;
        category_id?: string;
        date_from?: string;
        date_to?: string;
        per_page?: string;
    };
    categories: Category[];
}

export default function TicketIndex({ tickets, filters: initialFilters, categories }: Props) {
    const { auth } = usePage<SharedData>().props;
    const [isLoading, setIsLoading] = useState(false);
    const [filters, setFilters] = useState({
        search: initialFilters?.search || '',
        status: initialFilters?.status || 'all',
        priority: initialFilters?.priority || 'all',
        category_id: initialFilters?.category_id || 'all',
        date_from: initialFilters?.date_from || '',
        date_to: initialFilters?.date_to || '',
        per_page: initialFilters?.per_page || '10',
    });

    const updateFilters = useCallback((newFilters: any) => {
        setIsLoading(true);
        router.get('/tickets', newFilters, {
            preserveState: true,
            replace: true,
            onFinish: () => setIsLoading(false),
        });
    }, []);

    const debouncedFilter = useDebouncedCallback((newFilters) => {
        updateFilters(newFilters);
    }, 500);

    const handleFilterChange = (key: string, value: string) => {
        const newFilters = { ...filters, [key]: value };
        setFilters(newFilters);
        debouncedFilter(newFilters);
    };

    const resetFilters = () => {
        const defaultFilters = {
            search: '',
            status: 'all',
            priority: 'all',
            category_id: 'all',
            date_from: '',
            date_to: '',
            per_page: '10',
        };
        setFilters(defaultFilters);
        updateFilters(defaultFilters);
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'resolved': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
            case 'in_progress': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
            case 'open': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
            case 'pending': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
            case 'closed': return 'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-400';
            case 'client_non_identifie': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400';
            default: return 'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-400';
        }
    };

    const getExportUrl = (type: 'csv' | 'pdf') => {
        const params = new URLSearchParams();
        Object.entries(filters).forEach(([key, value]) => {
            if (value && value !== 'all') params.append(key, value);
        });
        return `/export/tickets/${type}?${params.toString()}`;
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="My Tickets" />
            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6 max-w-7xl mx-auto w-full">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">My Tickets</h1>
                        <p className="text-zinc-500 mt-1 text-sm">Gérez et suivez vos demandes de support en temps réel.</p>
                    </div>
                    <div className="flex flex-wrap gap-3 w-full md:w-auto">
                        {auth.user.role === 'client' && (
                            <Link
                                href="/tickets/create"
                                className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl hover:bg-blue-700 transition-all text-sm font-semibold shadow-lg shadow-blue-500/20 active:scale-95"
                            >
                                <Plus className="w-5 h-5" />
                                Create New Ticket
                            </Link>
                        )}
                    </div>
                </div>

                {/* Filters Section */}
                <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
                    <div className="flex items-center gap-2 mb-2">
                        <Filter className="w-4 h-4 text-zinc-400" />
                        <h2 className="text-sm font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">Advanced Filters</h2>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {/* Search */}
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                            <input
                                type="text"
                                placeholder="Search by Ticket No. or Subject..."
                                className="w-full pl-10 bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                                value={filters.search}
                                onChange={(e) => handleFilterChange('search', e.target.value)}
                            />
                        </div>

                        {/* Status Filter */}
                        <select
                            className="w-full bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                            value={filters.status}
                            onChange={(e) => handleFilterChange('status', e.target.value)}
                        >
                            <option value="all">All Statuses</option>
                            <option value="open">Open</option>
                            <option value="in_progress">In Progress</option>
                            <option value="pending">Pending</option>
                            <option value="resolved">Resolved</option>
                            <option value="closed">Closed</option>
                            <option value="client_non_identifie">Client Non Identifié</option>
                        </select>

                        {/* Service (Category) Filter */}
                        <select
                            className="w-full bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                            value={filters.category_id}
                            onChange={(e) => handleFilterChange('category_id', e.target.value)}
                        >
                            <option value="all">All Services</option>
                            {categories.map(cat => (
                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
                        {/* Date Range */}
                        <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-bold text-zinc-400 uppercase ml-1">From Date</label>
                            <input
                                type="date"
                                className="w-full bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                                value={filters.date_from}
                                onChange={(e) => handleFilterChange('date_from', e.target.value)}
                            />
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-bold text-zinc-400 uppercase ml-1">To Date</label>
                            <input
                                type="date"
                                className="w-full bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                                value={filters.date_to}
                                onChange={(e) => handleFilterChange('date_to', e.target.value)}
                            />
                        </div>

                        <div className="lg:col-span-2 flex items-end justify-end gap-3">
                            <button
                                onClick={resetFilters}
                                className="text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 text-sm font-medium transition-colors"
                            >
                                Reset Filters
                            </button>
                            <div className="h-10 w-[1px] bg-zinc-200 dark:bg-zinc-800 mx-2 hidden lg:block" />
                            <div className="flex gap-2">
                                <button
                                    onClick={() => window.open(getExportUrl('csv'), '_blank')}
                                    className="p-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-all text-emerald-600"
                                    title="Export CSV"
                                >
                                    <FileSpreadsheet className="w-5 h-5" />
                                </button>
                                <button
                                    onClick={() => window.open(getExportUrl('pdf'), '_blank')}
                                    className="p-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-all text-rose-600"
                                    title="Export PDF"
                                >
                                    <FileText className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Table Section */}
                <div className="relative overflow-hidden bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
                    {isLoading && (
                        <div className="absolute inset-0 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-[1px] z-10 flex items-center justify-center">
                            <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
                        </div>
                    )}

                    <div className="overflow-x-auto">
                        <table className="w-full text-left min-w-[1000px]">
                            <thead className="bg-zinc-50 dark:bg-zinc-800/50 text-[11px] uppercase text-zinc-500 font-bold border-b border-zinc-200 dark:border-zinc-800">
                                <tr>
                                    <th className="px-6 py-4">Ticket No.</th>
                                    <th className="px-6 py-4">Subject</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Service</th>
                                    <th className="px-6 py-4">Date</th>
                                    <th className="px-6 py-4">Created by</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 text-sm">
                                {tickets.data.length > 0 ? (
                                    tickets.data.map((ticket) => (
                                        <tr key={ticket.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors group">
                                            <td className="px-6 py-4">
                                                <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
                                                    #{ticket.ticket_number}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="font-semibold text-zinc-900 dark:text-zinc-100 max-w-[200px] truncate" title={ticket.subject}>
                                                    {ticket.subject}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${getStatusColor(ticket.status)}`}>
                                                    {ticket.status.replace('_', ' ')}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                                                    {ticket.category?.name || 'General'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-zinc-500 whitespace-nowrap">
                                                {formatRelativeTime(ticket.created_at)}
                                            </td>
                                            <td className="px-6 py-4 text-zinc-600 dark:text-zinc-400">
                                                {ticket.creator?.name || 'Unknown'}
                                            </td>
                                            <td className="px-6 py-4 text-zinc-600 dark:text-zinc-400 font-medium">
                                                {ticket.assigned_to_user?.name ||
                                                    ticket.assignedTo?.name ||
                                                    (ticket.status === 'resolved' ? 'Technician' : '—')}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-1.5 translate-x-2 group-hover:translate-x-0 transition-transform opacity-0 group-hover:opacity-100 duration-200">
                                                    <Link
                                                        href={resolveUrl(`/tickets/${ticket.id}`)}
                                                        className="p-1.5 text-zinc-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all"
                                                        title="View Details"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                    </Link>



                                                    {ticket.status === 'open' && (
                                                        <button
                                                            onClick={() => {
                                                                if (window.confirm('Delete this ticket? This action cannot be undone.')) {
                                                                    router.delete(`/tickets/${ticket.id}`, {
                                                                        onStart: () => setIsLoading(true),
                                                                        onFinish: () => setIsLoading(false),
                                                                        onSuccess: () => toast.success('Ticket deleted successfully'),
                                                                    });
                                                                }
                                                            }}
                                                            className="p-1.5 text-zinc-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
                                                            title="Delete Ticket"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={9} className="px-6 py-24 text-center">
                                            <div className="flex flex-col items-center justify-center max-w-xs mx-auto">
                                                <div className="w-16 h-16 bg-zinc-50 dark:bg-zinc-800 rounded-full flex items-center justify-center mb-4">
                                                    <Filter className="w-8 h-8 text-zinc-300" />
                                                </div>
                                                <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">No tickets found</h3>
                                                <p className="text-zinc-500 text-sm mt-1">
                                                    {Object.values(filters).some(v => v !== 'all' && v !== '' && v !== '10')
                                                        ? "Try adjusting your filters or search terms."
                                                        : "You haven't any tickets yet."}
                                                </p>
                                                {!Object.values(filters).some(v => v !== 'all' && v !== '' && v !== '10') && auth.user.role === 'client' && (
                                                    <Link
                                                        href="/tickets/create"
                                                        className="mt-6 inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-xl hover:bg-blue-700 transition-all text-sm font-semibold shadow-lg shadow-blue-500/20"
                                                    >
                                                        Create Your First Ticket
                                                    </Link>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Footer / Pagination Meta */}
                    <div className="bg-zinc-50 dark:bg-zinc-800/50 px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-4 border-t border-zinc-200 dark:border-zinc-800">
                        <div className="flex items-center gap-4">
                            <span className="text-xs text-zinc-500 font-medium whitespace-nowrap">
                                Displaying items {tickets.from || 0} to {tickets.to || 0} of {tickets.total} items
                            </span>
                            <div className="flex items-center gap-2">
                                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-tighter">Per Page</span>
                                <select
                                    className="bg-transparent border-0 text-xs font-bold text-zinc-700 dark:text-zinc-300 p-0 focus:ring-0 cursor-pointer"
                                    value={filters.per_page}
                                    onChange={(e) => handleFilterChange('per_page', e.target.value)}
                                >
                                    {[5, 10, 25, 50].map(n => (
                                        <option key={n} value={n}>{n}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Pagination Nav */}
                        {tickets.last_page > 1 && (
                            <nav className="flex items-center gap-1">
                                <Link
                                    href={resolveUrl(tickets.links[0]?.url)}
                                    className={`p-2 rounded-lg border transition-all ${!tickets.links[0]?.url ? 'bg-zinc-50 text-zinc-300 border-zinc-200 cursor-not-allowed' : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800'}`}
                                >
                                    <ChevronLeft className="w-4 h-4" />
                                </Link>

                                {tickets.links.slice(1, -1).map((link, i) => (
                                    <Link
                                        key={i}
                                        href={resolveUrl(link.url)}
                                        className={`min-w-[36px] h-9 flex items-center justify-center rounded-lg border text-sm font-bold transition-all ${link.active
                                            ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20'
                                            : !link.url
                                                ? 'text-zinc-300 border-transparent'
                                                : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800'
                                            }`}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ))}

                                <Link
                                    href={resolveUrl(tickets.links[tickets.links.length - 1]?.url)}
                                    className={`p-2 rounded-lg border transition-all ${!tickets.links[tickets.links.length - 1]?.url ? 'bg-zinc-50 text-zinc-300 border-zinc-200 cursor-not-allowed' : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800'}`}
                                >
                                    <ChevronRight className="w-4 h-4" />
                                </Link>
                            </nav>
                        )}
                    </div>
                </div>


            </div>
            <style>{`
                /* Simple fade-in for empty state icons */
                @keyframes bounce-subtle {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-5px); }
                }
                .empty-icon { animation: bounce-subtle 3s ease-in-out infinite; }
            `}</style>
        </AppLayout >
    );
}
