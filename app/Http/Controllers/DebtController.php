<?php

namespace App\Http\Controllers;

use App\Models\Debt;
use App\Models\DebtPayment;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Response;
use Inertia\Inertia;

class DebtController extends Controller
{
    public function index(Request $request)
    {
        $query = Debt::with('payments')->orderBy('date', 'desc');

        if ($request->search) {
            $s = $request->search;
            $query->where(function ($q) use ($s) {
                $q->where('client_name', 'like', "%{$s}%")
                    ->orWhereRaw("CAST(amount_total AS TEXT) LIKE ?", ["%{$s}%"]);
            });
        }
        if ($request->status) {
            $query->where('status', $request->status);
        }
        if ($request->month) {
            [$y, $m] = explode('-', $request->month);
            $query->whereMonth('date', $m)->whereYear('date', $y);
        }

        $debts = $query->paginate(15)->withQueryString();

        return Inertia::render('Debt/Index', [
            'debts' => $debts,
            'filters' => $request->only(['search', 'status', 'month']),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'date' => 'required|date',
            'client_name' => 'required|string|max:255',
            'client_telephone' => 'nullable|string|max:50',
            'amount_total' => 'required|numeric|min:0',
            'type' => 'required|in:commande,colis,autre',
        ]);

        Debt::create([
            ...$validated,
            'amount_paid' => 0,
            'status' => 'non_paye',
        ]);

        return redirect()->back()->with('success', 'Dette enregistrée.');
    }

    public function update(Request $request, Debt $debt)
    {
        $validated = $request->validate([
            'date' => 'required|date',
            'client_name' => 'required|string|max:255',
            'client_telephone' => 'nullable|string|max:50',
            'amount_total' => 'required|numeric|min:0',
            'type' => 'required|in:commande,colis,autre',
        ]);

        $debt->update($validated);
        return redirect()->back()->with('success', 'Dette mise à jour.');
    }

    public function destroy(Debt $debt)
    {
        $debt->delete();
        return redirect()->back()->with('success', 'Dette supprimée.');
    }

    public function pay(Request $request, Debt $debt)
    {
        $validated = $request->validate([
            'amount' => 'required|numeric|min:0.01',
            'method' => 'nullable|string|max:50',
            'note' => 'nullable|string|max:255',
        ]);

        $amount = (float) $validated['amount'];
        $remaining = $debt->remaining;
        if ($amount > $remaining) {
            return redirect()->back()->with('error', "Montant supérieur au reste ($remaining $).");
        }

        DebtPayment::create([
            'debt_id' => $debt->id,
            'date' => now(),
            'amount' => $amount,
            'method' => $validated['method'] ?? null,
            'note' => $validated['note'] ?? null,
        ]);

        $newPaid = (float) $debt->amount_paid + $amount;
        $total = (float) $debt->amount_total;
        $status = $newPaid >= $total ? 'paye' : 'partiel';
        $debt->update(['amount_paid' => $newPaid, 'status' => $status]);

        return redirect()->back()->with('success', 'Paiement enregistré.');
    }

    public function export(Request $request)
    {
        $query = Debt::orderBy('date', 'desc');
        if ($request->month) {
            [$y, $m] = explode('-', $request->month);
            $query->whereMonth('date', $m)->whereYear('date', $y);
        }
        $debts = $query->get();

        $csv = "Date,Client,Téléphone,Montant Total,Payé,Reste,Type,Statut\n";
        foreach ($debts as $d) {
            $reste = $d->remaining;
            $csv .= implode(',', [
                $d->date->format('Y-m-d'),
                "\"" . str_replace('"', '""', $d->client_name) . "\"",
                $d->client_telephone ?? '',
                $d->amount_total,
                $d->amount_paid,
                $reste,
                $d->type,
                $d->status,
            ]) . "\n";
        }

        $month = $request->month ?? Carbon::now()->format('Y-m');
        $filename = "dettes_{$month}.csv";
        return Response::streamDownload(function () use ($csv) { echo $csv; }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }
}
