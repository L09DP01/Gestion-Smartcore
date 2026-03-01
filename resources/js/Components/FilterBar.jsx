export default function FilterBar({ month, onMonthChange, onExport, onAdd, onReset, children }) {
    return (
        <div className="flex flex-wrap items-center gap-3 mb-6 p-4 bg-white rounded-xl border border-slate-200">
            {children}
            {month !== undefined && (
                <input
                    type="month"
                    value={month}
                    onChange={e => onMonthChange?.(e.target.value)}
                    className="border border-slate-200 rounded-lg px-3 py-2 text-sm"
                />
            )}
            <div className="flex-1" />
            <div className="flex items-center gap-2">
                {onExport && (
                    <a href={onExport} className="px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 font-medium text-slate-700 transition">
                        📥 Export Excel
                    </a>
                )}
                {onReset && (
                    <button onClick={onReset} className="px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 font-medium text-slate-700 transition">
                        🧹 Reset
                    </button>
                )}
                {onAdd && (
                    <button onClick={onAdd} className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium transition">
                        ➕ Ajouter
                    </button>
                )}
            </div>
        </div>
    );
}
