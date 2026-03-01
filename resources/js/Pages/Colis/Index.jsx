import { useState } from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import route from '../../route';
import AppLayout from '../../Layouts/AppLayout';
import FilterBar from '../../Components/FilterBar';
import Modal from '../../Components/Modal';

export default function ColisIndex({ batches, colis, selectedBatch, filters }) {
    const [showAdd, setShowAdd] = useState(false);
    const [showBatch, setShowBatch] = useState(false);
    const [editing, setEditing] = useState(null);

    const batchForm = useForm({ batch_date: new Date().toISOString().slice(0, 10) });
    const addForm = useForm({
        batch_id: selectedBatch?.id || '',
        client_name: '', client_telephone: '', tracking: '', poids: '', description: '',
        statut: 'dispo', payment_status: 'non_payer',
    });
    const editForm = useForm({
        client_name: '', client_telephone: '', tracking: '', poids: '', description: '',
        statut: 'dispo', payment_status: 'payer', prix: '',
    });

    const fmt = (d) => typeof d === 'string' ? d.slice(0, 10) : d;

    return (
        <AppLayout>
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-800">📦 Colis</h1>
                <p className="text-slate-500 mt-0.5">Gestion des colis par lot</p>
            </div>

            {/* Lot selector */}
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 mb-6 p-4 bg-white rounded-xl border border-slate-200">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 min-w-0">
                    <span className="text-slate-600 font-medium">Lot :</span>
                    <select
                        value={selectedBatch?.id || ''}
                        onChange={e => router.get(route('colis.index'), { batch_id: e.target.value || undefined })}
                        className="border border-slate-200 rounded-lg px-4 py-2.5 text-base sm:text-lg font-medium w-full sm:min-w-[200px]"
                    >
                        <option value="">-- Sélectionner un lot --</option>
                        {(batches?.data || []).map(b => (
                            <option key={b.id} value={b.id}>📅 {fmt(b.batch_date)} ({b.colis_count || 0} colis)</option>
                        ))}
                    </select>
                    <button onClick={() => setShowBatch(true)} className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-lg font-medium whitespace-nowrap">
                        + Créer lot
                    </button>
                </div>
                <div className="flex-1 hidden sm:block" />
                <div className="flex flex-wrap gap-2 sm:gap-3">
                    <a href={route('colis.export', { batch_id: selectedBatch?.id })} className="px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 font-medium text-sm sm:text-base">📥 Export Excel</a>
                    <button onClick={() => setShowAdd(true)} disabled={!selectedBatch} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base">
                        ➕ Ajouter colis
                    </button>
                </div>
            </div>

            {/* Add colis form - sticky on desktop */}
            {selectedBatch && (
                <div className="lg:flex gap-6 mb-6">
                    <div className="lg:w-80 shrink-0 mb-4 lg:mb-0">
                        <div className="bg-white rounded-xl border border-slate-200 p-4 sticky top-24">
                            <h3 className="font-semibold text-slate-800 mb-3">Ajouter colis</h3>
                            <form onSubmit={e => { e.preventDefault(); addForm.setData('batch_id', selectedBatch.id); addForm.post(route('colis.store'), { onSuccess: () => addForm.reset() }); }} className="space-y-3">
                                <input placeholder="Client" value={addForm.data.client_name} onChange={e => addForm.setData('client_name', e.target.value)} required className="w-full border border-slate-200 rounded-lg px-3 py-2" />
                                <input placeholder="Tracking" value={addForm.data.tracking} onChange={e => addForm.setData('tracking', e.target.value)} required className="w-full border border-slate-200 rounded-lg px-3 py-2" />
                                <input type="number" step="0.01" placeholder="Poids (lb)" value={addForm.data.poids} onChange={e => addForm.setData('poids', e.target.value)} required className="w-full border border-slate-200 rounded-lg px-3 py-2" />
                                <input placeholder="Description" value={addForm.data.description} onChange={e => addForm.setData('description', e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2" />
                                <select value={addForm.data.payment_status} onChange={e => addForm.setData('payment_status', e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2">
                                    <option value="non_payer">Non payé → Dette</option>
                                    <option value="payer">Payé</option>
                                </select>
                                <button type="submit" className="w-full py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-500 font-medium" disabled={addForm.processing}>Enregistrer</button>
                            </form>
                        </div>
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden overflow-x-auto">
                            <table className="w-full min-w-[640px]">
                                <thead className="bg-slate-50">
                                    <tr>
                                        <th className="text-left p-3 sm:p-4 font-semibold text-slate-600 text-sm whitespace-nowrap">Tracking</th>
                                        <th className="text-left p-3 sm:p-4 font-semibold text-slate-600 text-sm whitespace-nowrap">Client</th>
                                        <th className="text-left p-3 sm:p-4 font-semibold text-slate-600 text-sm whitespace-nowrap">Poids</th>
                                        <th className="text-left p-3 sm:p-4 font-semibold text-slate-600 text-sm whitespace-nowrap">Prix</th>
                                        <th className="text-left p-3 sm:p-4 font-semibold text-slate-600 text-sm whitespace-nowrap">Statut</th>
                                        <th className="text-left p-3 sm:p-4 font-semibold text-slate-600 text-sm whitespace-nowrap">Date</th>
                                        <th className="p-3 sm:p-4 font-semibold text-slate-600 text-sm whitespace-nowrap">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {(colis || []).map(c => (
                                        <tr key={c.id} className="border-t border-slate-100 hover:bg-slate-50 transition">
                                            <td className="p-3 sm:p-4 font-mono text-sm">{c.tracking}</td>
                                            <td className="p-3 sm:p-4 font-medium text-sm">{c.client_name}</td>
                                            <td className="p-3 sm:p-4 text-sm">{c.poids} lb</td>
                                            <td className="p-3 sm:p-4 font-semibold text-cyan-600 text-sm">{c.prix} $</td>
                                            <td className="p-3 sm:p-4"><span className={`px-2 py-0.5 rounded text-xs ${c.statut === 'livre' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'}`}>{c.statut}</span></td>
                                            <td className="p-3 sm:p-4 text-slate-500 text-sm">{c.created_at ? fmt(c.created_at) : '-'}</td>
                                            <td className="p-3 sm:p-4 text-sm">
                                                <button onClick={() => { editForm.setData({ ...c, prix: c.prix }); setEditing(c); }} className="text-blue-600 hover:underline mr-2">Modifier</button>
                                                <Link href={route('colis.destroy', c.id)} method="delete" as="button" className="text-red-600 hover:underline" confirm="Supprimer ?">Supprimer</Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {(!colis || colis.length === 0) && <p className="p-12 text-center text-slate-500">Sélectionnez un lot et ajoutez des colis</p>}
                        </div>
                    </div>
                </div>
            )}

            {!selectedBatch && <p className="text-center text-slate-500 py-12">Sélectionnez ou créez un lot pour commencer</p>}

            <Modal open={showBatch} onClose={() => setShowBatch(false)} title="Créer un nouveau lot">
                <form onSubmit={e => { e.preventDefault(); batchForm.post(route('colis.batch.create'), { onSuccess: () => setShowBatch(false) }); }} className="space-y-4">
                    <label className="block text-sm font-medium text-slate-600">Date du lot</label>
                    <input type="date" value={batchForm.data.batch_date} onChange={e => batchForm.setData('batch_date', e.target.value)} required className="w-full border border-slate-200 rounded-lg px-4 py-2" />
                    <button type="submit" className="w-full py-2.5 bg-amber-500 text-white rounded-lg font-medium hover:bg-amber-600" disabled={batchForm.processing}>Créer / Aller au lot</button>
                </form>
            </Modal>

            <Modal open={!!editing} onClose={() => setEditing(null)} title="Modifier colis">
                <form onSubmit={e => { e.preventDefault(); editForm.put(route('colis.update', editing.id), { onSuccess: () => setEditing(null) }); }} className="space-y-4">
                    <input placeholder="Client" value={editForm.data.client_name} onChange={e => editForm.setData('client_name', e.target.value)} required className="w-full border border-slate-200 rounded-lg px-4 py-2" />
                    <input placeholder="Tracking" value={editForm.data.tracking} onChange={e => editForm.setData('tracking', e.target.value)} required className="w-full border border-slate-200 rounded-lg px-4 py-2" />
                    <input type="number" step="0.01" placeholder="Prix" value={editForm.data.prix} onChange={e => editForm.setData('prix', e.target.value)} required className="w-full border border-slate-200 rounded-lg px-4 py-2" />
                    <select value={editForm.data.payment_status} onChange={e => editForm.setData('payment_status', e.target.value)} className="w-full border border-slate-200 rounded-lg px-4 py-2">
                        <option value="non_payer">Non payé</option>
                        <option value="payer">Payé</option>
                    </select>
                    <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 border border-slate-200 rounded-lg hover:bg-slate-50">Annuler</button>
                        <button type="submit" className="px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-500" disabled={editForm.processing}>Enregistrer</button>
                    </div>
                </form>
            </Modal>
        </AppLayout>
    );
}
