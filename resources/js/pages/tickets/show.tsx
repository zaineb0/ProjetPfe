import AppLayout from '@/layouts/app-layout';
import { Ticket } from '@/types/ticket';
import { Head, useForm, usePage, router } from '@inertiajs/react';
import { type BreadcrumbItem, SharedData } from '@/types';
import { FormEventHandler } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Tickets',
        href: '/tickets',
    },
    {
        title: 'Detail',
        href: '#',
    },
];

interface Props {
    ticket: Ticket;
    technicians?: any[];
    categories?: any[];
}

export default function TicketShow({ ticket, technicians, categories }: Props) {
    const { auth } = usePage<SharedData>().props;
    const isManager = ['manager', 'admin'].includes(auth.user.role);

    const handleUpdate = (type: string, value: any) => {
        router.post(`/tickets/${ticket.id}/${type}`, {
            [type === 'assign' ? 'assigned_to' : type]: value
        });
    };

    const { data, setData, post, processing, reset } = useForm({
        message: '',
        is_internal: false,
        attachments: null,
    }) as any;

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(`/tickets/${ticket.id}/messages`, {
            onSuccess: () => reset(),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Ticket ${ticket.ticket_number}`} />
            <div className="flex flex-col flex-1 h-[calc(100vh-64px)] w-full max-w-6xl mx-auto p-4 md:p-8 gap-6 overflow-hidden">
                {/* Header - Fixed Height */}
                <div className="flex-shrink-0 bg-white dark:bg-zinc-900 p-8 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 flex flex-col md:flex-row justify-between items-start gap-6">
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2 flex-wrap">
                            <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100 break-words">{ticket.subject}</h1>
                            <span className="text-zinc-400 font-mono text-lg whitespace-nowrap">#{ticket.ticket_number}</span>
                        </div>
                        <div className="flex flex-wrap gap-3 text-sm">
                            <span className="px-3 py-1 bg-zinc-100 dark:bg-zinc-800 rounded-full font-medium text-zinc-600 dark:text-zinc-400">Status: <span className="text-blue-600 font-bold uppercase">{ticket.status}</span></span>
                            <span className="px-3 py-1 bg-zinc-100 dark:bg-zinc-800 rounded-full font-medium text-zinc-600 dark:text-zinc-400">Priority: <span className="text-rose-600 font-bold uppercase">{ticket.priority}</span></span>
                            <span className="px-3 py-1 bg-zinc-100 dark:bg-zinc-800 rounded-full font-medium text-zinc-600 dark:text-zinc-400">Category: <span className="font-bold">{ticket.category?.name}</span></span>
                            {ticket.assignedTo && (
                                <span className="px-3 py-1 bg-zinc-100 dark:bg-zinc-800 rounded-full font-medium text-zinc-600 dark:text-zinc-400">Assigned: <span className="font-bold">{ticket.assignedTo.name}</span></span>
                            )}
                            {ticket.resolution_due_at && (
                                <span className="px-3 py-1 bg-zinc-100 dark:bg-zinc-800 rounded-full font-medium text-zinc-600 dark:text-zinc-400">
                                    Due: <span className={`font-bold ${new Date(ticket.resolution_due_at) < new Date() ? 'text-red-600' : 'text-green-600'}`}>{new Date(ticket.resolution_due_at).toLocaleDateString()}</span>
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-4 items-center bg-zinc-50 dark:bg-zinc-900/50 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 md:mt-22">
                        {/* Manager Only Controls */}

                        {/* Status Change - Manager OR Any Technician (Shared View) */}
                        {(isManager || auth.user.role === 'technician') && (
                            <div className="space-y-1">
                                <Label className="text-[10px] uppercase font-bold text-zinc-500">Status</Label>
                                <Select onValueChange={(v) => handleUpdate('status', v)} defaultValue={ticket.status}>
                                    <SelectTrigger className="w-[140px] h-9 bg-white dark:bg-zinc-800 font-bold uppercase text-xs">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="in_progress">IN PROGRESS</SelectItem>
                                        <SelectItem value="pending">PENDING</SelectItem>
                                        <SelectItem value="resolved">RESOLVED</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        )}

                        {/* Priority - Manager Only */}
                        {isManager && (
                            <div className="space-y-1">
                                <Label className="text-[10px] uppercase font-bold text-zinc-500">Priority</Label>
                                <Select onValueChange={(v) => handleUpdate('priority', v)} defaultValue={ticket.priority}>
                                    <SelectTrigger className="w-[120px] h-9 bg-white dark:bg-zinc-800 font-bold uppercase text-xs">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="low">LOW</SelectItem>
                                        <SelectItem value="normal">NORMAL</SelectItem>
                                        <SelectItem value="high">HIGH</SelectItem>
                                        <SelectItem value="critical">CRITICAL</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                    </div>
                </div>

                {/* Client Confirmation Banner */}
                {ticket.status === 'resolved' && auth.user.id === ticket.user_id && (
                    <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 p-6 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
                        <div>
                            <h3 className="text-lg font-bold text-green-800 dark:text-green-300">Is your issue resolved?</h3>
                            <p className="text-green-700 dark:text-green-400 text-sm">The technician has marked this ticket as resolved. Please confirm or reopen if the issue persists.</p>
                        </div>
                        <div className="flex gap-3">
                            <a
                                href={`/tickets/${ticket.id}/reopen`}
                                className="px-4 py-2 bg-white dark:bg-zinc-800 text-red-600 border border-red-200 dark:border-red-900/50 rounded-xl font-bold text-sm hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                            >
                                No, Reopen
                            </a>
                            <a
                                href={`/tickets/${ticket.id}/confirm`}
                                className="px-4 py-2 bg-green-600 text-white rounded-xl font-bold text-sm hover:bg-green-700 shadow-lg shadow-green-500/20 transition-all"
                            >
                                Yes, Issue Fixed
                            </a>
                        </div>
                    </div>
                )}

                {/* Messages Area - Scrollable */}
                <div className="flex-1 min-h-0 bg-zinc-50 dark:bg-zinc-950 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 overflow-y-auto space-y-6">
                    {/* Original Description as first message */}
                    <div className="flex flex-col gap-2 p-6 bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border-l-4 border-blue-600">
                        <div className="flex justify-between items-center mb-1">
                            <span className="font-bold text-zinc-900 dark:text-zinc-100 text-lg">{ticket.user?.name} <span className="text-xs font-normal text-zinc-400 ml-2 uppercase tracking-widest">(Author)</span></span>
                            <span className="text-xs text-zinc-500 font-medium bg-zinc-100 dark:bg-zinc-800 px-2 py-1 rounded">{new Date(ticket.created_at).toLocaleString()}</span>
                        </div>
                        <div className="text-zinc-700 dark:text-zinc-300 whitespace-pre-wrap break-words leading-relaxed">{ticket.description ?? "No description"}</div>

                        {ticket.attachments && ticket.attachments.length > 0 && (
                            <div className="mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                                <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-3">Original Attachments</p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {ticket.attachments.map(att => (
                                        <a
                                            key={att.id}
                                            href={`/storage/${att.path}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="group flex items-center gap-3 p-3 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl hover:border-blue-400 dark:hover:border-blue-500 transition-all shadow-sm"
                                        >
                                            <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg group-hover:bg-blue-600 transition-colors">
                                                <svg className="w-4 h-4 text-blue-600 dark:text-blue-400 group-hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                                                </svg>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs font-bold text-zinc-700 dark:text-zinc-200 truncate">{att.filename}</p>
                                                <p className="text-[10px] text-zinc-400 uppercase font-medium">Click to download</p>
                                            </div>
                                        </a>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {ticket.messages?.map((msg) => (
                        <div key={msg.id} className={`flex flex-col gap-2 p-6 rounded-2xl shadow-sm max-w-[85%] border transition-all hover:shadow-md
                            ${msg.is_internal ? 'bg-amber-50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-800' : ''}
                            ${!msg.is_internal && msg.user_id === auth.user.id
                                ? 'bg-blue-50 dark:bg-blue-900/10 ml-auto border-blue-200 dark:border-blue-900/30'
                                : ''}
                            ${!msg.is_internal && msg.user_id !== auth.user.id ? 'bg-white dark:bg-zinc-900 mr-auto border-zinc-200 dark:border-zinc-800' : ''}
                            ${msg.is_internal && msg.user_id === auth.user.id ? 'ml-auto' : ''}
                            ${msg.is_internal && msg.user_id !== auth.user.id ? 'mr-auto' : ''}
                            `}>
                            {!!msg.is_internal && <div className="text-[10px] font-bold uppercase tracking-widest text-amber-600 dark:text-amber-500 mb-1">Internal Note</div>}
                            <div className="flex justify-between items-center mb-1 gap-4">
                                <span className="font-bold text-zinc-900 dark:text-zinc-100">{msg.user?.name}</span>
                                <span className="text-[10px] uppercase font-bold text-zinc-400">{new Date(msg.created_at).toLocaleString()}</span>
                            </div>
                            <div className="text-zinc-700 dark:text-zinc-300 whitespace-pre-wrap break-words leading-relaxed">{msg.message}</div>

                            {msg.attachments && msg.attachments.length > 0 && (
                                <div className="mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                                    <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-3">Attachments</p>
                                    <div className="grid grid-cols-1 gap-2">
                                        {msg.attachments.map(att => (
                                            <a
                                                key={att.id}
                                                href={`/storage/${att.path}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="group flex items-center gap-3 p-3 bg-white dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl hover:border-blue-400 dark:hover:border-blue-500 transition-all shadow-sm"
                                            >
                                                <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg group-hover:bg-blue-600 transition-colors">
                                                    <svg className="w-4 h-4 text-blue-600 dark:text-blue-400 group-hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                                                    </svg>
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-xs font-bold text-zinc-700 dark:text-zinc-200 truncate">{att.filename}</p>
                                                    <p className="text-[10px] text-zinc-400 uppercase font-medium">Click to download</p>
                                                </div>
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                {/* Reply Box - Fixed Height */}
                <div className="flex-shrink-0 bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-lg border border-zinc-200 dark:border-zinc-800 mb-4 md:mb-0">
                    <form onSubmit={submit}>
                        <div className="flex flex-col gap-4">
                            <div className="w-full">
                                <textarea
                                    value={data.message}
                                    onChange={(e) => setData('message', e.target.value)}
                                    placeholder="Ecrire une réponse..."
                                    className="w-full min-h-[100px] p-4 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-sm focus:ring-2 focus:ring-blue-500/20 transition-all resize-none shadow-inner"
                                    required
                                />
                                <div className="mt-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    <div className="relative group">
                                        <input
                                            type="file"
                                            multiple
                                            onChange={(e) => setData('attachments', e.target.files as any)}
                                            className="hidden"
                                            id="file-upload"
                                        />
                                        <label
                                            htmlFor="file-upload"
                                            className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs font-bold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700 cursor-pointer transition-all active:scale-95 shadow-sm"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                                            </svg>
                                            Attach Files
                                        </label>
                                        {data.attachments && (
                                            <span className="ml-3 text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest font-mono">
                                                {data.attachments.length} file(s) selected
                                            </span>
                                        )}
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-bold text-sm transition-all active:scale-95 shadow-lg shadow-blue-500/30 disabled:opacity-50"
                                    >
                                        {processing ? (
                                            <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                        ) : (
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                            </svg>
                                        )}
                                        Send Message
                                    </button>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center justify-between mt-4">
                            {(isManager || auth.user.role === 'technician') && (
                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="internal_mode"
                                        checked={data.is_internal}
                                        onCheckedChange={(c: boolean) => setData('is_internal', c)}
                                    />
                                    <Label htmlFor="internal_mode" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                        Internal Note
                                    </Label>
                                </div>
                            )}
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
