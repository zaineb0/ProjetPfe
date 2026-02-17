import '../css/app.css';
import './bootstrap';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { Toaster } from 'react-hot-toast';
import { initializeTheme } from './hooks/use-appearance';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

// Synchronize theme with SSR/Blade preference immediately
initializeTheme();

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    resolve: (name) => resolvePageComponent(`./Pages/${name}.tsx`, import.meta.glob('./Pages/**/*.tsx')),
    setup({ el, App, props }) {
        const root = createRoot(el);

        // This ensures Tailwind v4 styles (injected by Vite) are parsed before React renders
        requestAnimationFrame(() => {
            root.render(
                <>
                    <App {...props} />
                    <Toaster position="top-right" />
                </>
            );

            // Re-reveal body after React has mounted and layout is stable
            requestAnimationFrame(() => {
                document.body.style.opacity = '1';
            });
        });
    },
    progress: {
        color: '#4B5563',
    },
});
