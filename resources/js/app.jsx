import './bootstrap';
import '../css/app.css';
import route from './route';
globalThis.route = route;

import { createInertiaApp } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';
import { Component } from 'react';

class ErrorBoundary extends Component {
    state = { error: null };
    static getDerivedStateFromError(error) {
        return { error };
    }
    render() {
        if (this.state.error) {
            return (
                <div className="min-h-screen bg-slate-50 flex items-center justify-center p-8">
                    <div className="bg-white rounded-xl shadow-lg p-8 max-w-lg">
                        <h1 className="text-xl font-bold text-red-600 mb-2">Erreur React</h1>
                        <pre className="text-sm text-slate-700 overflow-auto p-4 bg-slate-100 rounded whitespace-pre-wrap">
                            {this.state.error.toString()}
                        </pre>
                    </div>
                </div>
            );
        }
        return this.props.children;
    }
}

createInertiaApp({
    title: (title) => (title ? `${title} - Smartcore Gestion` : 'Smartcore Gestion'),
    resolve: (name) => import(`./Pages/${name}.jsx`),
    setup({ el, App, props }) {
        const root = createRoot(el);
        root.render(
            <ErrorBoundary>
                <App {...props} />
            </ErrorBoundary>
        );
    },
    progress: {
        color: '#0ea5e9',
        showSpinner: true,
    },
});
