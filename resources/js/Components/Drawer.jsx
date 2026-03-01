export default function Drawer({ open, onClose, title, children }) {
    if (!open) return null;
    return (
        <>
            <div className="fixed inset-0 bg-black/30 z-40 animate-fade-in" onClick={onClose} />
            <div className="fixed top-0 right-0 h-full w-full sm:max-w-md bg-white shadow-2xl z-50 overflow-y-auto animate-fade-in">
                <div className="p-4 sm:p-6 border-b border-slate-200 flex justify-between items-center sticky top-0 bg-white">
                    <h2 className="text-lg sm:text-xl font-bold text-slate-800">{title}</h2>
                    <button onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100 text-slate-500">✕</button>
                </div>
                <div className="p-4 sm:p-6">{children}</div>
            </div>
        </>
    );
}
