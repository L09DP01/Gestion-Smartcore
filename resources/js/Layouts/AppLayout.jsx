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
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        if (flash?.success || flash?.error) {
            setShowFlash(true);
            const t = setTimeout(() => setShowFlash(false), 4000);
            return () => clearTimeout(t);
        }
    }, [flash]);

    useEffect(() => {
        setMobileMenuOpen(false);
    }, [pathname]);

    const handleSearch = (e) => {
        e.preventDefault();
        const q = searchQuery.trim();
        if (q) router.get(route('zelle.index'), { search: q });
    };

    const NavContent = () => (
        <>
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
        </>
    );

    return (
        <div className="min-h-screen bg-slate-100">
            {/* Mobile overlay */}
            {mobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={() => setMobileMenuOpen(false)}
                />
            )}

            {/* Sidebar - desktop: fixed, mobile: slide-in */}
            <aside className={`fixed left-0 top-0 h-full w-60 bg-slate-900 text-white flex flex-col z-50 shadow-xl transition-transform duration-300 lg:translate-x-0 ${
                mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
            }`}>
                <div className="p-5 border-b border-slate-700 flex items-center justify-between">
                    <Link href="/dashboard" className="flex items-center">
                        <img src="/images/smartcore-logo.png" alt="Smartcore Express" className="h-8 sm:h-9 w-auto object-contain" />
                    </Link>
                    <button onClick={() => setMobileMenuOpen(false)} className="lg:hidden p-2 text-slate-400 hover:text-white rounded">✕</button>
                </div>
                <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
                    <NavContent />
                </nav>
                <div className="p-3 border-t border-slate-700">
                    <Link href={route('logout')} method="post" as="button" className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition">
                        <span>🚪</span>
                        <span>Déconnexion</span>
                    </Link>
                </div>
            </aside>

            {/* Topbar */}
            <header className="sticky top-0 left-0 lg:left-60 right-0 h-14 bg-white border-b border-slate-200 flex items-center justify-between gap-2 px-4 sm:px-6 z-30 shadow-sm">
                <button onClick={() => setMobileMenuOpen(true)} className="lg:hidden p-2 -ml-2 rounded-lg hover:bg-slate-100 text-slate-600">
                    <span className="text-xl">☰</span>
                </button>
                <form onSubmit={handleSearch} className="flex-1 min-w-0 max-w-xl">
                    <div className="flex items-center gap-2">
                        <span className="text-slate-400 hidden sm:inline">🔎</span>
                        <input
                            type="text"
                            placeholder="Recherche..."
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            className="flex-1 min-w-0 border-0 bg-slate-100 rounded-lg px-3 sm:px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:bg-white"
                        />
                    </div>
                </form>
                <div className="flex items-center gap-2 shrink-0">
                    <input type="month" value={globalMonth} onChange={e => setGlobalMonth(e.target.value)} className="hidden sm:block border border-slate-200 rounded-lg px-2 sm:px-3 py-1.5 text-sm" />
                    {(alerts?.debts_unpaid > 0 || alerts?.orders_unpaid > 0) && (
                        <div className="flex items-center gap-1">
                            {alerts.debts_unpaid > 0 && (
                                <Link href="/debts" className="flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-100 text-amber-800 text-xs sm:text-sm font-medium">
                                    <span>🧾</span>
                                    <span className="hidden md:inline">{alerts.debts_unpaid} dette{alerts.debts_unpaid > 1 ? 's' : ''}</span>
                                </Link>
                            )}
                            {alerts.orders_unpaid > 0 && (
                                <Link href="/orders" className="flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-100 text-rose-800 text-xs sm:text-sm font-medium">
                                    <span>🛒</span>
                                    <span className="hidden md:inline">{alerts.orders_unpaid} com.</span>
                                </Link>
                            )}
                        </div>
                    )}
                </div>
            </header>

            {/* Content */}
            <main className="lg:ml-60 mt-14 min-h-[calc(100vh-3.5rem)]">
                {showFlash && (flash?.success || flash?.error) && (
                    <div className={`fixed top-20 right-4 sm:right-6 left-4 sm:left-auto z-50 px-4 py-3 rounded-lg shadow-xl animate-fade-in max-w-sm sm:max-w-md ${
                        flash.success ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'
                    }`}>
                        {flash.success || flash.error}
                    </div>
                )}
                <div className="p-4 sm:p-6">{children}</div>
            </main>
        </div>
    );
}
