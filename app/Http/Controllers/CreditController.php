<?php

namespace App\Http\Controllers;

use App\Models\Credit;
use App\Models\CreditPayment;
use App\Models\Debt;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Response;
use Inertia\Inertia;

class CreditController extends Controller
{
    public function index(Request $request)
    {
        $query = Credit::with('payments')->orderBy('date', 'desc');

        if ($request->search) {
            $s = $request->search;
            $query->where('client_name', 'like', "%{$s}%");
        }
        if ($request->status) {
            $query->where('status', $request->status);
        }
        if ($request->month) {
            [$y, $m] = explode('-', $request->month);
            $query->whereMonth('date', $m)->whereYear('date', $y);
        }

        $credits = $query->paginate(15)->withQueryString();
        $debts = Debt::whereIn('status', ['non_paye', 'partiel'])->orderBy('date', 'desc')->get();

        return Inertia::render('Credit/Index', [
            'credits' => $credits,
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
            'type' => 'required|in:remboursement,reduction,erreur,autre',
        ]);

        Credit::create([
            ...$validated,
            'amount_paid' => 0,
            'status' => 'non_paye',
        ]);

        return redirect()->back()->with('success', 'Crédit enregistré.');
    }

    public function update(Request $request, Credit $credit)
    {
        $validated = $request->validate([
            'date' => 'required|date',
            'client_name' => 'required|string|max:255',
            'client_telephone' => 'nullable|string|max:50',
            'amount_total' => 'required|numeric|min:0',
            'type' => 'required|in:remboursement,reduction,erreur,autre',
        ]);

        $credit->update($validated);
        return redirect()->back()->with('success', 'Crédit mis à jour.');
    }

    public function destroy(Credit $credit)
    {
        $credit->delete();
        return redirect()->back()->with('success', 'Crédit supprimé.');
    }

    public function pay(Request $request, Credit $credit)
    {
        $validated = $request->validate([
            'amount' => 'required|numeric|min:0.01',
            'note' => 'nullable|string|max:255',
        ]);

        $amount = (float) $validated['amount'];
        $remaining = $credit->remaining;
        if ($amount > $remaining) {
            return redirect()->back()->with('error', "Montant supérieur au reste ($remaining $).");
        }

        CreditPayment::create([
            'credit_id' => $credit->id,
            'date' => now(),
            'amount' => $amount,
            'note' => $validated['note'] ?? null,
        ]);

        $newPaid = (float) $credit->amount_paid + $amount;
        $total = (float) $credit->amount_total;
        $status = $newPaid >= $total ? 'paye' : 'partiel';
        $credit->update(['amount_paid' => $newPaid, 'status' => $status]);

        return redirect()->back()->with('success', 'Remboursement enregistré.');
    }

    public function apply(Request $request, Credit $credit)
    {
        $validated = $request->validate([
            'debt_id' => 'required|exists:debts,id',
            'amount' => 'required|numeric|min:0.01',
        ]);

        $debt = Debt::findOrFail($validated['debt_id']);
        $amount = (float) $validated['amount'];
        $creditRemaining = $credit->remaining;
        $debtRemaining = $debt->remaining;

        if ($amount > min($creditRemaining, $debtRemaining)) {
            return redirect()->back()->with('error', 'Montant invalide.');
        }

        $debt->payments()->create([
            'date' => now(),
            'amount' => $amount,
            'method' => 'credit',
            'note' => "Appliqué depuis crédit #{$credit->id}",
        ]);

        $newDebtPaid = (float) $debt->amount_paid + $amount;
        $debt->update([
            'amount_paid' => $newDebtPaid,
            'status' => $newDebtPaid >= (float) $debt->amount_total ? 'paye' : 'partiel',
        ]);

        $credit->payments()->create([
            'date' => now(),
            'amount' => $amount,
            'note' => "Appliqué sur dette #{$debt->id}",
        ]);

        $newCreditPaid = (float) $credit->amount_paid + $amount;
        $credit->update([
            'amount_paid' => $newCreditPaid,
            'status' => $newCreditPaid >= (float) $credit->amount_total ? 'paye' : 'partiel',
        ]);

        return redirect()->back()->with('success', 'Crédit appliqué sur la dette.');
    }

    public function export(Request $request)
    {
        $query = Credit::orderBy('date', 'desc');
        if ($request->month) {
            [$y, $m] = explode('-', $request->month);
            $query->whereMonth('date', $m)->whereYear('date', $y);
        }
        $credits = $query->get();

        $csv = "Date,Client,Montant Total,Payé,Reste,Type,Statut\n";
        foreach ($credits as $c) {
            $csv .= implode(',', [
                $c->date->format('Y-m-d'),
                "\"" . str_replace('"', '""', $c->client_name) . "\"",
                $c->amount_total,
                $c->amount_paid,
                $c->remaining,
                $c->type,
                $c->status,
            ]) . "\n";
        }

        $month = $request->month ?? Carbon::now()->format('Y-m');
        $filename = "credits_{$month}.csv";
        return Response::streamDownload(function () use ($csv) { echo $csv; }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }
}
