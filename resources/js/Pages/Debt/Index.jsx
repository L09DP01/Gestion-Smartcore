import { useState } from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import route from '../../route';
import AppLayout from '../../Layouts/AppLayout';
import FilterBar from '../../Components/FilterBar';
import Modal from '../../Components/Modal';

export default function DebtIndex({ debts, filters }) {
    const [showAdd, setShowAdd] = useState(false);
    const [paying, setPaying] = useState(null);
    const payForm = useForm({ amount: '', method: 'cash', note: '' });
    const addForm = useForm({
        date: new Date().toISOString().slice(0, 10),
        client_name: '', client_telephone: '', amount_total: '', type: 'autre',
    });

    const monthOpt = filters?.month || new Date().toISOString().slice(0, 7);
    const fmt = (d) => typeof d === 'string' ? d.slice(0, 10) : d;
    const statusBadge = (s) => {
        const c = s === 'paye' ? 'bg-emerald-100 text-emerald-800' : s === 'partiel' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800';
        return <span className={`px-2 py-0.5 rounded text-xs font-medium ${c}`}>{s}</span>;
    };

    return (
        <AppLayout>
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-800">🧾 Dettes</h1>
                <p className="text-slate-500 mt-0.5">Gestion des dettes et paiements</p>
            </div>

            <FilterBar
                month={monthOpt}
                onMonthChange={(m) => router.get(route('debts.index'), { ...(filters || {}), month: m })}
                onExport={route('debts.export', { month: monthOpt })}
                onAdd={() => setShowAdd(true)}
                onReset={() => router.get(route('debts.index'))}
            />

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden overflow-x-auto">
                <table className="w-full min-w-[680px]">
                    <thead className="bg-slate-50">
                        <tr>
                            <th className="text-left p-3 sm:p-4 font-semibold text-slate-600 text-sm whitespace-nowrap">Date</th>
                            <th className="text-left p-3 sm:p-4 font-semibold text-slate-600 text-sm whitespace-nowrap">Client</th>
                            <th className="text-left p-3 sm:p-4 font-semibold text-slate-600 text-sm whitespace-nowrap">Montant</th>
                            <th className="text-left p-3 sm:p-4 font-semibold text-slate-600 text-sm whitespace-nowrap">Payé</th>
                            <th className="text-left p-3 sm:p-4 font-semibold text-slate-600 text-sm whitespace-nowrap">Reste</th>
                            <th className="text-left p-3 sm:p-4 font-semibold text-slate-600 text-sm whitespace-nowrap">Type</th>
                            <th className="text-left p-3 sm:p-4 font-semibold text-slate-600 text-sm whitespace-nowrap">Statut</th>
                            <th className="p-3 sm:p-4 font-semibold text-slate-600 text-sm whitespace-nowrap">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {(debts?.data || []).map(d => {
                            const reste = (parseFloat(d.amount_total) - parseFloat(d.amount_paid)).toFixed(2);
                            return (
                                <tr key={d.id} className="border-t border-slate-100 hover:bg-slate-50 transition">
                                    <td className="p-3 sm:p-4 text-sm">{fmt(d.date)}</td>
                                    <td className="p-3 sm:p-4 font-medium text-sm">{d.client_name}</td>
                                    <td className="p-3 sm:p-4 text-sm">{d.amount_total} $</td>
                                    <td className="p-3 sm:p-4 text-emerald-600 text-sm">{d.amount_paid} $</td>
                                    <td className="p-3 sm:p-4 font-semibold text-amber-600 text-sm">{reste} $</td>
                                    <td className="p-3 sm:p-4 text-slate-500 text-sm">{d.type}</td>
                                    <td className="p-3 sm:p-4">{statusBadge(d.status)}</td>
                                    <td className="p-3 sm:p-4 text-sm">
                                        {d.status !== 'paye' && (
                                            <button onClick={() => setPaying(d)} className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-sm font-medium mr-2">Payer</button>
                                        )}
                                        <Link href={route('debts.destroy', d.id)} method="delete" as="button" className="text-red-600 hover:underline text-sm" confirm="Supprimer ?">Supprimer</Link>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
                {(debts?.data || []).length === 0 && <p className="p-12 text-center text-slate-500">Aucune dette</p>}
            </div>
            {(debts?.prev_page_url || debts?.next_page_url) && (
                <div className="mt-4 flex flex-wrap gap-2">
                    {debts?.prev_page_url && <Link href={debts.prev_page_url} className="px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50">← Précédent</Link>}
                    {debts?.next_page_url && <Link href={debts.next_page_url} className="px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50">Suivant →</Link>}
                </div>
            )}

            <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Nouvelle dette">
                <form onSubmit={e => { e.preventDefault(); addForm.post(route('debts.store'), { onSuccess: () => { setShowAdd(false); addForm.reset(); } }); }} className="space-y-4">
                    <input type="date" value={addForm.data.date} onChange={e => addForm.setData('date', e.target.value)} required className="w-full border border-slate-200 rounded-lg px-4 py-2" />
                    <input placeholder="Nom client" value={addForm.data.client_name} onChange={e => addForm.setData('client_name', e.target.value)} required className="w-full border border-slate-200 rounded-lg px-4 py-2" />
                    <input type="number" step="0.01" placeholder="Montant" value={addForm.data.amount_total} onChange={e => addForm.setData('amount_total', e.target.value)} required className="w-full border border-slate-200 rounded-lg px-4 py-2" />
                    <select value={addForm.data.type} onChange={e => addForm.setData('type', e.target.value)} className="w-full border border-slate-200 rounded-lg px-4 py-2">
                        <option value="commande">Commande</option>
                        <option value="colis">Colis</option>
                        <option value="autre">Autre</option>
                    </select>
                    <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 border border-slate-200 rounded-lg hover:bg-slate-50">Annuler</button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500" disabled={addForm.processing}>Enregistrer</button>
                    </div>
                </form>
            </Modal>

            <Modal open={!!paying} onClose={() => setPaying(null)} title={paying ? `Payer - ${paying.client_name}` : ''}>
                {paying && (
                    <p className="mb-4 text-slate-600">Reste à payer : <strong className="text-xl text-amber-600">{(parseFloat(paying.amount_total) - parseFloat(paying.amount_paid)).toFixed(2)} $</strong></p>
                )}
                <form onSubmit={e => { e.preventDefault(); payForm.post(route('debts.pay', paying?.id), { onSuccess: () => { setPaying(null); payForm.reset(); } }); }} className="space-y-4">
                    <input type="number" step="0.01" placeholder="Montant à payer" value={payForm.data.amount} onChange={e => payForm.setData('amount', e.target.value)} required className="w-full border border-slate-200 rounded-lg px-4 py-2" />
                    <select value={payForm.data.method} onChange={e => payForm.setData('method', e.target.value)} className="w-full border border-slate-200 rounded-lg px-4 py-2">
                        <option value="cash">Espèces</option>
                        <option value="zelle">Zelle</option>
                        <option value="moncash">MonCash</option>
                        <option value="credit">Crédit</option>
                    </select>
                    <input placeholder="Note" value={payForm.data.note} onChange={e => payForm.setData('note', e.target.value)} className="w-full border border-slate-200 rounded-lg px-4 py-2" />
                    <button type="submit" className="w-full py-2.5 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-500" disabled={payForm.processing}>Confirmer paiement</button>
                </form>
            </Modal>
        </AppLayout>
    );
}
