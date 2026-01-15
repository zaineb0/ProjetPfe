import { router } from '@inertiajs/react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { CalendarDays } from 'lucide-react';

interface PeriodSelectorProps {
    currentPeriod: number;
}

export function PeriodSelector({ currentPeriod }: PeriodSelectorProps) {
    const handlePeriodChange = (value: string) => {
        router.get(
            window.location.pathname,
            { period: value },
            { preserveState: true, preserveScroll: true, replace: true }
        );
    };

    return (
        <div className="flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-muted-foreground" />
            <Select
                value={currentPeriod.toString()}
                onValueChange={handlePeriodChange}
            >
                <SelectTrigger className="w-[140px] h-9">
                    <SelectValue placeholder="Select period" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="7">Last 7 Days</SelectItem>
                    <SelectItem value="30">Last 30 Days</SelectItem>
                    <SelectItem value="90">Last 90 Days</SelectItem>
                </SelectContent>
            </Select>
        </div>
    );
}
