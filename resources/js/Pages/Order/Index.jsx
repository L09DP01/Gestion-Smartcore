import { useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import route from '../../route';
import AppLayout from '../../Layouts/AppLayout';
import FilterBar from '../../Components/FilterBar';
import Modal from '../../Components/Modal';

export default function OrderIndex({ orders }) {
    const [editing, setEditing] = useState(null);

    const addForm = useForm({
        client_name: '', client_telephone: '', total: '', paid: '0', images: [],
    });
    const editForm = useForm({
        client_name: '', client_telephone: '', total: '', paid: '', images: [],
    });

    const statusBadge = (s) => {
        const c = s === 'paye' ? 'bg-emerald-100 text-emerald-800' : s === 'partial' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800';
        return <span className={`px-2 py-0.5 rounded text-xs font-medium ${c}`}>{s}</span>;
    };

    return (
        <AppLayout>
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-800">🛒 Commandes</h1>
                <p className="text-slate-500 mt-0.5">Les commandes impayées créent automatiquement une dette</p>
            </div>

            {/* Nouvelle commande card */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
                <h2 className="text-lg font-semibold text-slate-800 mb-4">Nouvelle commande</h2>
                <form onSubmit={e => { e.preventDefault(); addForm.post(route('orders.store'), { forceFormData: true, onSuccess: () => addForm.reset() }); }} className="grid md:grid-cols-2 lg:grid-cols-5 gap-4">
                    <input placeholder="Client" value={addForm.data.client_name} onChange={e => addForm.setData('client_name', e.target.value)} required className="border border-slate-200 rounded-lg px-4 py-2" />
                    <input type="number" step="0.01" placeholder="Total $" value={addForm.data.total} onChange={e => addForm.setData('total', e.target.value)} required className="border border-slate-200 rounded-lg px-4 py-2" />
                    <input type="number" step="0.01" placeholder="Montant payé $" value={addForm.data.paid} onChange={e => addForm.setData('paid', e.target.value)} className="border border-slate-200 rounded-lg px-4 py-2" />
                    <div>
                        <label className="block text-sm text-slate-500 mb-1">Images (max 5)</label>
                        <input type="file" accept="image/*" multiple onChange={e => addForm.setData('images', Array.from(e.target.files || []))} className="w-full border border-slate-200 rounded-lg px-4 py-2 text-sm" />
                    </div>
                    <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 h-fit" disabled={addForm.processing}>Enregistrer</button>
                </form>
                {addForm.errors?.total && <p className="text-red-600 text-sm mt-2">{addForm.errors.total}</p>}
            </div>

            <FilterBar
                onExport={route('orders.export')}
                onReset={() => window.location.reload()}
            />

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden overflow-x-auto">
                <table className="w-full min-w-[720px]">
                    <thead className="bg-slate-50">
                        <tr>
                            <th className="text-left p-3 sm:p-4 font-semibold text-slate-600 text-sm whitespace-nowrap">Date</th>
                            <th className="text-left p-3 sm:p-4 font-semibold text-slate-600 text-sm whitespace-nowrap">Client</th>
                            <th className="text-left p-3 sm:p-4 font-semibold text-slate-600 text-sm whitespace-nowrap">Total</th>
                            <th className="text-left p-3 sm:p-4 font-semibold text-slate-600 text-sm whitespace-nowrap">Payé</th>
                            <th className="text-left p-3 sm:p-4 font-semibold text-slate-600 text-sm whitespace-nowrap">Reste</th>
                            <th className="text-left p-3 sm:p-4 font-semibold text-slate-600 text-sm whitespace-nowrap">Statut</th>
                            <th className="text-left p-3 sm:p-4 font-semibold text-slate-600 text-sm whitespace-nowrap">Images</th>
                            <th className="p-3 sm:p-4 font-semibold text-slate-600 text-sm whitespace-nowrap">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {(orders?.data || []).map(o => {
                            const reste = (parseFloat(o.total) - parseFloat(o.paid || 0)).toFixed(2);
                            const dateStr = o.created_at ? (typeof o.created_at === 'string' ? o.created_at.slice(0, 10) : o.created_at) : '-';
                            return (
                                <tr key={o.id} className="border-t border-slate-100 hover:bg-slate-50 transition">
                                    <td className="p-3 sm:p-4 text-slate-500 text-sm">{dateStr}</td>
                                    <td className="p-3 sm:p-4 font-medium text-sm">{o.client_name}</td>
                                    <td className="p-3 sm:p-4 text-sm">{o.total} $</td>
                                    <td className="p-3 sm:p-4 text-emerald-600 text-sm">{o.paid || 0} $</td>
                                    <td className="p-3 sm:p-4 font-semibold text-amber-600 text-sm">{reste} $</td>
                                    <td className="p-3 sm:p-4">{statusBadge(o.status)}</td>
                                    <td className="p-3 sm:p-4 text-sm">{o.images?.length || 0} img</td>
                                    <td className="p-3 sm:p-4 text-sm">
                                        <button onClick={() => { editForm.setData({ ...o, paid: o.paid }); setEditing(o); }} className="text-blue-600 hover:underline mr-2">Modifier</button>
                                        <Link href={route('orders.destroy', o.id)} method="delete" as="button" className="text-red-600 hover:underline" confirm="Supprimer ?">Supprimer</Link>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
                {(orders?.data || []).length === 0 && <p className="p-12 text-center text-slate-500">Aucune commande</p>}
            </div>
            {(orders?.prev_page_url || orders?.next_page_url) && (
                <div className="mt-4 flex flex-wrap gap-2">
                    {orders?.prev_page_url && <Link href={orders.prev_page_url} className="px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50">← Précédent</Link>}
                    {orders?.next_page_url && <Link href={orders.next_page_url} className="px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50">Suivant →</Link>}
                </div>
            )}

            <Modal open={!!editing} onClose={() => setEditing(null)} title="Modifier commande">
                <form onSubmit={e => { e.preventDefault(); editForm.put(route('orders.update', editing.id), { onSuccess: () => setEditing(null) }); }} className="space-y-4">
                    <input placeholder="Client" value={editForm.data.client_name} onChange={e => editForm.setData('client_name', e.target.value)} required className="w-full border border-slate-200 rounded-lg px-4 py-2" />
                    <input type="number" step="0.01" placeholder="Total" value={editForm.data.total} onChange={e => editForm.setData('total', e.target.value)} required className="w-full border border-slate-200 rounded-lg px-4 py-2" />
                    <input type="number" step="0.01" placeholder="Montant payé" value={editForm.data.paid} onChange={e => editForm.setData('paid', e.target.value)} required className="w-full border border-slate-200 rounded-lg px-4 py-2" />
                    <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 border border-slate-200 rounded-lg hover:bg-slate-50">Annuler</button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500" disabled={editForm.processing}>Enregistrer</button>
                    </div>
                </form>
            </Modal>
        </AppLayout>
    );
}
