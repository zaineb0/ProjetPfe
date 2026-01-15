import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { AlertCircle, AlertTriangle, ArrowDown, ChevronRight } from 'lucide-react';

interface PriorityBadgeProps {
    priority: string;
    className?: string;
}

export function PriorityBadge({ priority, className }: PriorityBadgeProps) {
    const p = priority.toLowerCase();

    const config = {
        critical: { label: 'Critical', color: 'bg-red-100 text-red-700 border-red-200', icon: AlertCircle, pulse: true },
        high: { label: 'High', color: 'bg-orange-100 text-orange-700 border-orange-200', icon: AlertTriangle, pulse: false },
        normal: { label: 'Normal', color: 'bg-blue-100 text-blue-700 border-blue-200', icon: ChevronRight, pulse: false },
        low: { label: 'Low', color: 'bg-slate-100 text-slate-700 border-slate-200', icon: ArrowDown, pulse: false },
    }[p] || { label: priority, color: 'bg-slate-100 text-slate-700', icon: ChevronRight, pulse: false };

    const Icon = config.icon;

    return (
        <div className={cn(
            "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold border",
            config.color,
            config.pulse && "animate-pulse",
            className
        )}>
            <Icon className="w-3 h-3" />
            {config.label}
        </div>
    );
}
