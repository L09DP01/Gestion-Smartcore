import { useState } from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import route from '../../route';
import AppLayout from '../../Layouts/AppLayout';
import FilterBar from '../../Components/FilterBar';
import Modal from '../../Components/Modal';
import Drawer from '../../Components/Drawer';

export default function ZelleIndex({ transfers, filters }) {
    const [showAdd, setShowAdd] = useState(false);
    const [editing, setEditing] = useState(null);
    const [selected, setSelected] = useState(null);

    const addForm = useForm({
        date: new Date().toISOString().slice(0, 10),
        sender_name: '', sender_telephone: '', sender_email: '',
        receiver_name: '', receiver_telephone: '', receiver_email: '',
        montant: '', note: '',
    });

    const editForm = useForm({
        date: '', sender_name: '', sender_telephone: '', sender_email: '',
        receiver_name: '', receiver_telephone: '', receiver_email: '',
        montant: '', note: '',
    });

    const monthOpt = filters?.month || new Date().toISOString().slice(0, 7);
    const fmt = (d) => typeof d === 'string' ? d.slice(0, 10) : d;

    const submitAdd = (e) => { e.preventDefault(); addForm.post(route('zelle.store'), { onSuccess: () => { setShowAdd(false); addForm.reset(); } }); };
    const submitEdit = (e) => { e.preventDefault(); editForm.put(route('zelle.update', editing.id), { onSuccess: () => { setEditing(null); setSelected(null); } }); };
    const openEdit = (t) => {
        editForm.setData({
            date: fmt(t.date), sender_name: t.sender_name, sender_telephone: t.sender_telephone || '', sender_email: t.sender_email || '',
            receiver_name: t.receiver_name, receiver_telephone: t.receiver_telephone || '', receiver_email: t.receiver_email || '',
            montant: t.montant, note: t.note || '',
        });
        setEditing(t);
        setSelected(t);
    };

    return (
        <AppLayout>
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-800">🟦 Smartcore Zelle</h1>
                <p className="text-slate-500 mt-0.5">Gestion des transferts Zelle</p>
            </div>

            <FilterBar
                month={monthOpt}
                onMonthChange={(m) => router.get(route('zelle.index'), { ...(filters || {}), month: m })}
                onExport={route('zelle.export', { month: monthOpt })}
                onAdd={() => setShowAdd(true)}
                onReset={() => router.get(route('zelle.index'))}
            >
                <form onSubmit={e => { e.preventDefault(); router.get(route('zelle.index'), { search: e.target.search?.value, month: e.target.month?.value }); }} className="flex gap-2">
                    <input name="search" placeholder="Recherche client, montant..." defaultValue={filters?.search} className="border border-slate-200 rounded-lg px-3 py-2 text-sm w-64" />
                    <button type="submit" className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium">Rechercher</button>
                </form>
            </FilterBar>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full">
                    <thead className="bg-slate-50">
                        <tr>
                            <th className="text-left p-4 font-semibold text-slate-600">Date</th>
                            <th className="text-left p-4 font-semibold text-slate-600">Expéditeur</th>
                            <th className="text-left p-4 font-semibold text-slate-600">Destinataire</th>
                            <th className="text-left p-4 font-semibold text-slate-600">Montant</th>
                            <th className="text-left p-4 font-semibold text-slate-600">Note</th>
                            <th className="p-4 font-semibold text-slate-600 w-24">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {(transfers?.data || []).map(t => (
                            <tr
                                key={t.id}
                                onClick={() => setSelected(t)}
                                className="border-t border-slate-100 hover:bg-blue-50 cursor-pointer transition"
                            >
                                <td className="p-4">{fmt(t.date)}</td>
                                <td className="p-4 font-medium">{t.sender_name}</td>
                                <td className="p-4">{t.receiver_name}</td>
                                <td className="p-4 font-semibold text-blue-600">{t.montant} $</td>
                                <td className="p-4 text-slate-500">{t.note || '-'}</td>
                                <td className="p-4" onClick={e => e.stopPropagation()}>
                                    <button onClick={() => openEdit(t)} className="text-blue-600 hover:underline mr-2">Modifier</button>
                                    <Link href={route('zelle.destroy', t.id)} method="delete" as="button" className="text-red-600 hover:underline" confirm="Supprimer ?">Supprimer</Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {(transfers?.data || []).length === 0 && <p className="p-12 text-center text-slate-500">Aucun transfert</p>}
            </div>
            {(transfers?.prev_page_url || transfers?.next_page_url) && (
                <div className="mt-4 flex gap-2">
                    {transfers?.prev_page_url && <Link href={transfers.prev_page_url} className="px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50">← Précédent</Link>}
                    {transfers?.next_page_url && <Link href={transfers.next_page_url} className="px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50">Suivant →</Link>}
                </div>
            )}

            <Drawer open={!!selected} onClose={() => setSelected(null)} title="Détail transfert">
                {selected && (
                    <div className="space-y-4">
                        <p><span className="text-slate-500">Date:</span> <strong>{fmt(selected.date)}</strong></p>
                        <p><span className="text-slate-500">Expéditeur:</span> <strong>{selected.sender_name}</strong> {selected.sender_telephone && `(${selected.sender_telephone})`}</p>
                        <p><span className="text-slate-500">Destinataire:</span> <strong>{selected.receiver_name}</strong> {selected.receiver_telephone && `(${selected.receiver_telephone})`}</p>
                        <p><span className="text-slate-500">Montant:</span> <strong className="text-blue-600">{selected.montant} $</strong></p>
                        <p><span className="text-slate-500">Note:</span> {selected.note || '-'}</p>
                        <div className="pt-4 flex gap-2">
                            <button onClick={() => openEdit(selected)} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500">Modifier</button>
                            <Link href={route('zelle.destroy', selected.id)} method="delete" as="button" className="px-4 py-2 border border-red-200 text-red-600 rounded-lg hover:bg-red-50" confirm="Supprimer ?">Supprimer</Link>
                        </div>
                    </div>
                )}
            </Drawer>

            <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Nouveau transfert Zelle">
                <form onSubmit={submitAdd} className="space-y-4">
                    <input type="date" value={addForm.data.date} onChange={e => addForm.setData('date', e.target.value)} required className="w-full border border-slate-200 rounded-lg px-4 py-2" />
                    <div className="grid grid-cols-2 gap-3">
                        <input placeholder="Nom expéditeur" value={addForm.data.sender_name} onChange={e => addForm.setData('sender_name', e.target.value)} required className="border border-slate-200 rounded-lg px-4 py-2" />
                        <input placeholder="Tél expéditeur" value={addForm.data.sender_telephone} onChange={e => addForm.setData('sender_telephone', e.target.value)} className="border border-slate-200 rounded-lg px-4 py-2" />
                        <input placeholder="Nom destinataire" value={addForm.data.receiver_name} onChange={e => addForm.setData('receiver_name', e.target.value)} required className="border border-slate-200 rounded-lg px-4 py-2" />
                        <input placeholder="Tél destinataire" value={addForm.data.receiver_telephone} onChange={e => addForm.setData('receiver_telephone', e.target.value)} className="border border-slate-200 rounded-lg px-4 py-2" />
                    </div>
                    <input type="number" step="0.01" placeholder="Montant (USD)" value={addForm.data.montant} onChange={e => addForm.setData('montant', e.target.value)} required className="w-full border border-slate-200 rounded-lg px-4 py-2" />
                    <input placeholder="Note" value={addForm.data.note} onChange={e => addForm.setData('note', e.target.value)} className="w-full border border-slate-200 rounded-lg px-4 py-2" />
                    <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 border border-slate-200 rounded-lg hover:bg-slate-50">Annuler</button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500" disabled={addForm.processing}>Enregistrer</button>
                    </div>
                </form>
            </Modal>

            <Modal open={!!editing} onClose={() => setEditing(null)} title="Modifier transfert">
                <form onSubmit={submitEdit} className="space-y-4">
                    <input type="date" value={editForm.data.date} onChange={e => editForm.setData('date', e.target.value)} required className="w-full border border-slate-200 rounded-lg px-4 py-2" />
                    <div className="grid grid-cols-2 gap-3">
                        <input placeholder="Nom expéditeur" value={editForm.data.sender_name} onChange={e => editForm.setData('sender_name', e.target.value)} required className="border border-slate-200 rounded-lg px-4 py-2" />
                        <input placeholder="Nom destinataire" value={editForm.data.receiver_name} onChange={e => editForm.setData('receiver_name', e.target.value)} required className="border border-slate-200 rounded-lg px-4 py-2" />
                    </div>
                    <input type="number" step="0.01" placeholder="Montant" value={editForm.data.montant} onChange={e => editForm.setData('montant', e.target.value)} required className="w-full border border-slate-200 rounded-lg px-4 py-2" />
                    <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 border border-slate-200 rounded-lg hover:bg-slate-50">Annuler</button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500" disabled={editForm.processing}>Enregistrer</button>
                    </div>
                </form>
            </Modal>
        </AppLayout>
    );
}
