import { Link } from '@inertiajs/react';
import AppLayout from '../Layouts/AppLayout';
import route from '../route';

export default function Dashboard({ kpis, recentActivity }) {
    const kpiCards = [
        { label: 'Zelle (ce mois)', value: `${kpis?.zelle_month ?? 0} $`, sub: `${kpis?.zelle_count ?? 0} tx`, color: 'blue', href: route('zelle.index') },
        { label: 'Colis (ce mois)', value: kpis?.colis_month ?? 0, sub: `${kpis?.colis_poids ?? 0} lb`, color: 'cyan', href: route('colis.index') },
        { label: 'Dette restante', value: `${kpis?.debt_remaining ?? 0} $`, sub: '', color: 'amber', href: route('debts.index') },
        { label: 'Crédit restant', value: `${kpis?.credit_remaining ?? 0} $`, sub: '', color: 'emerald', href: route('credits.index') },
        { label: 'Commandes impayées', value: kpis?.orders_unpaid ?? 0, sub: `${kpis?.orders_unpaid_amount ?? 0} $`, color: 'rose', href: route('orders.index') },
    ];

    const colorClasses = {
        blue: 'from-blue-500 to-blue-600',
        cyan: 'from-cyan-500 to-cyan-600',
        amber: 'from-amber-500 to-amber-600',
        emerald: 'from-emerald-500 to-emerald-600',
        rose: 'from-rose-500 to-rose-600',
    };

    const quickActions = [
        { label: 'Nouveau Zelle', href: '/zelle', icon: '🟦', fn: 'zelle' },
        { label: 'Nouveau lot colis', href: '/colis', icon: '📦', fn: 'colis' },
        { label: 'Nouvelle commande', href: '/orders', icon: '🛒', fn: 'order' },
        { label: 'Ajouter dette', href: '/debts', icon: '🧾', fn: 'debt' },
        { label: 'Ajouter crédit', href: '/credits', icon: '💳', fn: 'credit' },
    ];

    const activityIcons = { zelle: '🟦', colis: '📦', debt: '🧾', credit: '💳', order: '🛒' };

    return (
        <AppLayout>
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
                <p className="text-slate-500 mt-0.5">Vue d'ensemble Smartcore Express</p>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-8">
                {kpiCards.map(({ label, value, sub, color, href }) => (
                    <Link
                        key={href}
                        href={href}
                        className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-lg hover:border-slate-300 transition-all duration-200 group"
                    >
                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colorClasses[color]} flex items-center justify-center text-white text-xl mb-4 group-hover:scale-105 transition`} />
                        <p className="text-slate-500 text-sm font-medium">{label}</p>
                        <p className="text-2xl font-bold text-slate-800 mt-1 tracking-tight">{value}</p>
                        {sub && <p className="text-slate-400 text-xs mt-0.5">{sub}</p>}
                    </Link>
                ))}
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Quick Actions */}
                <div className="lg:col-span-1">
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                        <h2 className="text-lg font-semibold text-slate-800 mb-4">Actions rapides</h2>
                        <div className="space-y-2">
                            {quickActions.map(({ label, href, icon }) => (
                                <Link
                                    key={href}
                                    href={href}
                                    className="flex items-center gap-3 px-4 py-3 rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50 transition group"
                                >
                                    <span className="text-xl">{icon}</span>
                                    <span className="font-medium text-slate-700 group-hover:text-blue-600">+ {label}</span>
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Recent Activity */}
                <div className="lg:col-span-2">
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                        <h2 className="text-lg font-semibold text-slate-800 mb-4">Dernières activités</h2>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="text-left text-slate-500 border-b border-slate-200">
                                        <th className="pb-2 font-medium">Type</th>
                                        <th className="pb-2 font-medium">Détail</th>
                                        <th className="pb-2 font-medium">Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {(recentActivity || []).map((act, i) => (
                                        <tr key={i} className="border-b border-slate-100 hover:bg-slate-50 transition">
                                            <td className="py-2.5">
                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                                                    <span>{activityIcons[act.type] || '•'}</span>
                                                    {act.label}
                                                </span>
                                            </td>
                                            <td className="py-2.5 text-slate-600">{act.detail}</td>
                                            <td className="py-2.5 text-slate-400">{act.date}</td>
                                        </tr>
                                    ))}
                                    {(!recentActivity || recentActivity.length === 0) && (
                                        <tr><td colSpan={3} className="py-8 text-center text-slate-400">Aucune activité récente</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
