import { useState } from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import route from '../../route';
import AppLayout from '../../Layouts/AppLayout';
import FilterBar from '../../Components/FilterBar';
import Modal from '../../Components/Modal';

export default function CreditIndex({ credits, debts, filters }) {
    const [showAdd, setShowAdd] = useState(false);
    const [paying, setPaying] = useState(null);
    const [applying, setApplying] = useState(null);

    const addForm = useForm({
        date: new Date().toISOString().slice(0, 10),
        client_name: '', client_telephone: '', amount_total: '', type: 'autre',
    });
    const payForm = useForm({ amount: '', note: '' });
    const applyForm = useForm({ debt_id: '', amount: '' });

    const monthOpt = filters?.month || new Date().toISOString().slice(0, 7);
    const fmt = (d) => typeof d === 'string' ? d.slice(0, 10) : d;
    const unpaidDebts = (debts || []).filter(d => d.status !== 'paye');

    return (
        <AppLayout>
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-800">💳 Crédits</h1>
                <p className="text-slate-500 mt-0.5">Gestion des crédits (remboursement ou application sur dette)</p>
            </div>

            <FilterBar
                month={monthOpt}
                onMonthChange={(m) => router.get(route('credits.index'), { ...(filters || {}), month: m })}
                onExport={route('credits.export', { month: monthOpt })}
                onAdd={() => setShowAdd(true)}
                onReset={() => router.get(route('credits.index'))}
            />

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden overflow-x-auto">
                <table className="w-full min-w-[640px]">
                    <thead className="bg-slate-50">
                        <tr>
                            <th className="text-left p-3 sm:p-4 font-semibold text-slate-600 text-sm whitespace-nowrap">Date</th>
                            <th className="text-left p-3 sm:p-4 font-semibold text-slate-600 text-sm whitespace-nowrap">Client</th>
                            <th className="text-left p-3 sm:p-4 font-semibold text-slate-600 text-sm whitespace-nowrap">Total</th>
                            <th className="text-left p-3 sm:p-4 font-semibold text-slate-600 text-sm whitespace-nowrap">Payé</th>
                            <th className="text-left p-3 sm:p-4 font-semibold text-slate-600 text-sm whitespace-nowrap">Reste</th>
                            <th className="text-left p-3 sm:p-4 font-semibold text-slate-600 text-sm whitespace-nowrap">Type</th>
                            <th className="p-3 sm:p-4 font-semibold text-slate-600 text-sm whitespace-nowrap">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {(credits?.data || []).map(c => {
                            const reste = (parseFloat(c.amount_total) - parseFloat(c.amount_paid || 0)).toFixed(2);
                            return (
                                <tr key={c.id} className="border-t border-slate-100 hover:bg-slate-50 transition">
                                    <td className="p-3 sm:p-4 text-sm">{fmt(c.date)}</td>
                                    <td className="p-3 sm:p-4 font-medium text-sm">{c.client_name}</td>
                                    <td className="p-3 sm:p-4 text-sm">{c.amount_total} $</td>
                                    <td className="p-3 sm:p-4 text-emerald-600 text-sm">{c.amount_paid || 0} $</td>
                                    <td className="p-3 sm:p-4 font-semibold text-cyan-600 text-sm">{reste} $</td>
                                    <td className="p-3 sm:p-4 text-slate-500 text-sm">{c.type}</td>
                                    <td className="p-3 sm:p-4 text-sm">
                                        {c.status !== 'paye' && (
                                            <>
                                                <button onClick={() => setPaying(c)} className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-sm font-medium mr-2">Rembourser</button>
                                                <button onClick={() => { setApplying(c); applyForm.setData('debt_id', ''); }} className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-sm font-medium mr-2">Appliquer sur dette</button>
                                            </>
                                        )}
                                        <Link href={route('credits.destroy', c.id)} method="delete" as="button" className="text-red-600 hover:underline text-sm" confirm="Supprimer ?">Supprimer</Link>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
                {(credits?.data || []).length === 0 && <p className="p-12 text-center text-slate-500">Aucun crédit</p>}
            </div>
            {(credits?.prev_page_url || credits?.next_page_url) && (
                <div className="mt-4 flex flex-wrap gap-2">
                    {credits?.prev_page_url && <Link href={credits.prev_page_url} className="px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50">← Précédent</Link>}
                    {credits?.next_page_url && <Link href={credits.next_page_url} className="px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50">Suivant →</Link>}
                </div>
            )}

            <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Nouveau crédit">
                <form onSubmit={e => { e.preventDefault(); addForm.post(route('credits.store'), { onSuccess: () => { setShowAdd(false); addForm.reset(); } }); }} className="space-y-4">
                    <input type="date" value={addForm.data.date} onChange={e => addForm.setData('date', e.target.value)} required className="w-full border border-slate-200 rounded-lg px-4 py-2" />
                    <input placeholder="Nom client" value={addForm.data.client_name} onChange={e => addForm.setData('client_name', e.target.value)} required className="w-full border border-slate-200 rounded-lg px-4 py-2" />
                    <input type="number" step="0.01" placeholder="Montant" value={addForm.data.amount_total} onChange={e => addForm.setData('amount_total', e.target.value)} required className="w-full border border-slate-200 rounded-lg px-4 py-2" />
                    <select value={addForm.data.type} onChange={e => addForm.setData('type', e.target.value)} className="w-full border border-slate-200 rounded-lg px-4 py-2">
                        <option value="remboursement">Remboursement</option>
                        <option value="reduction">Réduction</option>
                        <option value="erreur">Erreur</option>
                        <option value="autre">Autre</option>
                    </select>
                    <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 border border-slate-200 rounded-lg hover:bg-slate-50">Annuler</button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500" disabled={addForm.processing}>Enregistrer</button>
                    </div>
                </form>
            </Modal>

            <Modal open={!!paying} onClose={() => setPaying(null)} title="Rembourser le crédit">
                <form onSubmit={e => { e.preventDefault(); payForm.post(route('credits.pay', paying.id), { onSuccess: () => { setPaying(null); payForm.reset(); } }); }} className="space-y-4">
                    <input type="number" step="0.01" placeholder="Montant" value={payForm.data.amount} onChange={e => payForm.setData('amount', e.target.value)} required className="w-full border border-slate-200 rounded-lg px-4 py-2" />
                    <input placeholder="Note" value={payForm.data.note} onChange={e => payForm.setData('note', e.target.value)} className="w-full border border-slate-200 rounded-lg px-4 py-2" />
                    <button type="submit" className="w-full py-2.5 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-500" disabled={payForm.processing}>Confirmer remboursement</button>
                </form>
            </Modal>

            <Modal open={!!applying} onClose={() => setApplying(null)} title="Appliquer crédit sur une dette">
                <form onSubmit={e => { e.preventDefault(); applyForm.post(route('credits.apply', applying.id), { onSuccess: () => setApplying(null) }); }} className="space-y-4">
                    <select value={applyForm.data.debt_id} onChange={e => applyForm.setData('debt_id', e.target.value)} required className="w-full border border-slate-200 rounded-lg px-4 py-2">
                        <option value="">Choisir une dette</option>
                        {unpaidDebts.map(d => (
                            <option key={d.id} value={d.id}>{d.client_name} - {(parseFloat(d.amount_total) - parseFloat(d.amount_paid || 0)).toFixed(2)} $</option>
                        ))}
                    </select>
                    <input type="number" step="0.01" placeholder="Montant à appliquer" value={applyForm.data.amount} onChange={e => applyForm.setData('amount', e.target.value)} required className="w-full border border-slate-200 rounded-lg px-4 py-2" />
                    <button type="submit" className="w-full py-2.5 bg-amber-600 text-white rounded-lg font-medium hover:bg-amber-500" disabled={applyForm.processing}>Appliquer</button>
                </form>
            </Modal>
        </AppLayout>
    );
}
