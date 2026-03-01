import { Link, router, usePage } from '@inertiajs/react';
import route from '../route';
import { useEffect, useState } from 'react';

function isActive(pathname, href) {
    if (href === '/dashboard') return pathname === '/dashboard';
    return pathname.startsWith(href);
}

const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: '📊' },
    { href: '/zelle', label: 'Smartcore Zelle', icon: '🟦' },
    { href: '/colis', label: 'Colis', icon: '📦' },
    { href: '/debts', label: 'Dettes', icon: '🧾' },
    { href: '/credits', label: 'Crédits', icon: '💳' },
    { href: '/orders', label: 'Commandes', icon: '🛒' },
];

export default function AppLayout({ children, title }) {
    const page = usePage();
    const { flash, alerts } = page.props;
    const pathname = new URL(page.url, 'http://x').pathname;
    const [showFlash, setShowFlash] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [globalMonth, setGlobalMonth] = useState(new Date().toISOString().slice(0, 7));

    useEffect(() => {
        if (flash?.success || flash?.error) {
            setShowFlash(true);
            const t = setTimeout(() => setShowFlash(false), 4000);
            return () => clearTimeout(t);
        }
    }, [flash]);

    const handleSearch = (e) => {
        e.preventDefault();
        const q = searchQuery.trim();
        if (q) router.get(route('zelle.index'), { search: q });
    };

    return (
        <div className="min-h-screen bg-slate-100">
            {/* Sidebar */}
            <aside className="fixed left-0 top-0 h-full w-60 bg-slate-900 text-white flex flex-col z-40 shadow-xl">
                <div className="p-5 border-b border-slate-700">
                    <Link href="/dashboard" className="flex items-center gap-2">
                        <span className="text-2xl font-bold text-blue-400">Smartcore</span>
                        <span className="text-slate-400 text-sm">Express</span>
                    </Link>
                </div>
                <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
                    {navItems.map(({ href, label, icon }) => (
                        <Link
                            key={href}
                            href={href}
                            className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 ${
                                isActive(pathname, href)
                                    ? 'bg-blue-600 text-white shadow-lg'
                                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                            }`}
                        >
                            <span className="text-lg">{icon}</span>
                            <span className="font-medium">{label}</span>
                        </Link>
                    ))}
                </nav>
                <div className="p-3 border-t border-slate-700">
                    <Link href={route('logout')} method="post" as="button" className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition">
                        <span>🚪</span>
                        <span>Déconnexion</span>
                    </Link>
                </div>
            </aside>

            {/* Topbar */}
            <header className="sticky top-0 left-60 right-0 h-14 bg-white border-b border-slate-200 flex items-center justify-between px-6 z-30 shadow-sm">
                <form onSubmit={handleSearch} className="flex items-center gap-2 flex-1 max-w-xl">
                    <span className="text-slate-400">🔎</span>
                    <input
                        type="text"
                        placeholder="Recherche (client, tracking...)"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="flex-1 border-0 bg-slate-100 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:bg-white"
                    />
                </form>
                <div className="flex items-center gap-4">
                    <input type="month" value={globalMonth} onChange={e => setGlobalMonth(e.target.value)} className="border border-slate-200 rounded-lg px-3 py-1.5 text-sm" />
                    {(alerts?.debts_unpaid > 0 || alerts?.orders_unpaid > 0) && (
                        <div className="flex items-center gap-2">
                            {alerts.debts_unpaid > 0 && (
                                <Link href="/debts" className="flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-100 text-amber-800 text-sm font-medium">
                                    <span>🧾</span> {alerts.debts_unpaid} dette{alerts.debts_unpaid > 1 ? 's' : ''} impayée{alerts.debts_unpaid > 1 ? 's' : ''}
                                </Link>
                            )}
                            {alerts.orders_unpaid > 0 && (
                                <Link href="/orders" className="flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-100 text-rose-800 text-sm font-medium">
                                    <span>🛒</span> {alerts.orders_unpaid} commande{alerts.orders_unpaid > 1 ? 's' : ''} impayée{alerts.orders_unpaid > 1 ? 's' : ''}
                                </Link>
                            )}
                        </div>
                    )}
                </div>
            </header>

            {/* Content */}
            <main className="ml-60 mt-14 min-h-[calc(100vh-3.5rem)]">
                {showFlash && (flash?.success || flash?.error) && (
                    <div className={`fixed top-20 right-6 z-50 px-4 py-3 rounded-lg shadow-xl animate-fade-in ${
                        flash.success ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'
                    }`}>
                        {flash.success || flash.error}
                    </div>
                )}
                <div className="p-6">{children}</div>
            </main>
        </div>
    );
}
