export default function Modal({ open, onClose, title, children }) {
    if (!open) return null;
    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 sm:p-6 animate-fade-in" onClick={onClose}>
            <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto animate-fade-in" onClick={e => e.stopPropagation()}>
                <div className="p-4 sm:p-6">
                    <h2 className="text-lg sm:text-xl font-bold text-slate-800 mb-4">{title}</h2>
                    {children}
                </div>
            </div>
        </div>
    );
}
