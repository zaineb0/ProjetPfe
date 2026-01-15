import { Breadcrumbs } from '@/components/breadcrumbs';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { type BreadcrumbItem as BreadcrumbItemType, SharedData } from '@/types';
import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Link, router, usePage } from '@inertiajs/react';
import { formatDistanceToNow } from 'date-fns';
import { useState, useEffect } from 'react';

export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    const { auth } = usePage<SharedData>().props;
    const [unreadCount, setUnreadCount] = useState(auth.user.unread_notifications_count);

    useEffect(() => {
        setUnreadCount(auth.user.unread_notifications_count);
    }, [auth.user.unread_notifications_count]);

    const handleOpenChange = (open: boolean) => {
        if (open && unreadCount > 0) {
            setUnreadCount(0); // Optimistic update
            // Mark all notifications as read when dropdown opens
            fetch('/notifications/mark-all-read', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
            }).then(() => {
                // Reload Inertia data to update notification count
                router.reload({ only: ['auth'] });
            });
        }
    };

    return (
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-sidebar-border/50 px-6 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 md:px-4">
            <div className="flex items-center gap-2">
                <SidebarTrigger className="-ml-1" />
                <Breadcrumbs breadcrumbs={breadcrumbs} />
            </div>

            <div className="flex items-center gap-2">
                <DropdownMenu onOpenChange={handleOpenChange}>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="relative group h-9 w-9 cursor-pointer"
                        >
                            <Bell className="!size-5 opacity-80 group-hover:opacity-100" />
                            {unreadCount > 0 && (
                                <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white shadow-sm ring-1 ring-white dark:ring-zinc-900">
                                    {unreadCount}
                                </span>
                            )}
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-80">
                        <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        {auth.user.recent_notifications && auth.user.recent_notifications.length > 0 ? (
                            <div className="max-h-[400px] overflow-y-auto">
                                {auth.user.recent_notifications.map((notification: any) => (
                                    <DropdownMenuItem key={notification.id} asChild>
                                        <Link
                                            href={notification.data.ticket_id ? `/tickets/${notification.data.ticket_id}` : '#'}
                                            className="flex flex-col items-start gap-1 p-3 cursor-pointer"
                                        >
                                            <div className={`font-medium text-sm ${notification.read_at ? 'text-muted-foreground' : 'text-foreground'}`}>
                                                {notification.data.title || 'New Notification'}
                                            </div>
                                            <div className={`text-xs ${notification.read_at ? 'text-zinc-400' : 'text-muted-foreground'} line-clamp-2`}>
                                                {notification.data.message || notification.data.body}
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
                                            </div>
                                        </Link>
                                    </DropdownMenuItem>
                                ))}
                            </div>
                        ) : (
                            <DropdownMenuItem className="text-sm text-muted-foreground py-8 text-center cursor-default" disabled>
                                No new notifications
                            </DropdownMenuItem>
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
}
