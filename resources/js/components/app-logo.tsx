import logo from '@/assets/logoultrasoft.png';

export default function AppLogo() {
    return (
        <div className="flex items-center gap-2">
            <div className="flex aspect-square size-10 items-center justify-center rounded-md overflow-hidden">
                <img src={logo} alt="UltraSoft Logo" className="size-full object-contain" />
            </div>
            <div className="grid flex-1 text-left text-sm">
                <span className="mb-0.5 truncate leading-tight font-bold text-zinc-900 dark:text-zinc-100">
                    ULTRASOFT
                </span>
                <span className="truncate text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                    HelpDesk
                </span>
            </div>
        </div>
    );
}
