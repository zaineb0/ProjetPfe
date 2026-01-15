import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface ChartContainerProps {
    title: string;
    description?: string;
    children: React.ReactNode;
    className?: string;
}

export function ChartContainer({ title, description, children, className }: ChartContainerProps) {
    return (
        <Card className={cn("flex flex-col", className)}>
            <CardHeader>
                <CardTitle className="text-base">{title}</CardTitle>
                {description && <CardDescription>{description}</CardDescription>}
            </CardHeader>
            <CardContent className="flex-1 pb-4">
                <div className="h-[300px] w-full items-center justify-center flex">
                    {children}
                </div>
            </CardContent>
        </Card>
    );
}
