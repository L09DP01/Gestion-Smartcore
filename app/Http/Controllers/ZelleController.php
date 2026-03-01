<?php

namespace App\Http\Controllers;

use App\Models\ZelleTransfer;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Response;
use Inertia\Inertia;

class ZelleController extends Controller
{
    public function index(Request $request)
    {
        $query = ZelleTransfer::query()->orderBy('date', 'desc');

        if ($request->search) {
            $s = $request->search;
            $query->where(function ($q) use ($s) {
                $q->where('sender_name', 'like', "%{$s}%")
                    ->orWhere('receiver_name', 'like', "%{$s}%")
                    ->orWhere('note', 'like', "%{$s}%")
                    ->orWhereRaw("CAST(montant AS TEXT) LIKE ?", ["%{$s}%"]);
            });
        }
        if ($request->month) {
            [$y, $m] = explode('-', $request->month);
            $query->whereMonth('date', $m)->whereYear('date', $y);
        }

        $transfers = $query->paginate(15)->withQueryString();

        return Inertia::render('Zelle/Index', [
            'transfers' => $transfers,
            'filters' => $request->only(['search', 'month']),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'date' => 'required|date',
            'sender_name' => 'required|string|max:255',
            'sender_telephone' => 'nullable|string|max:50',
            'sender_email' => 'nullable|email',
            'receiver_name' => 'required|string|max:255',
            'receiver_telephone' => 'nullable|string|max:50',
            'receiver_email' => 'nullable|email',
            'montant' => 'required|numeric|min:0',
            'note' => 'nullable|string|max:500',
        ]);

        ZelleTransfer::create($validated);
        return redirect()->back()->with('success', 'Transfert Zelle enregistré.');
    }

    public function update(Request $request, ZelleTransfer $zelle)
    {
        $validated = $request->validate([
            'date' => 'required|date',
            'sender_name' => 'required|string|max:255',
            'sender_telephone' => 'nullable|string|max:50',
            'sender_email' => 'nullable|email',
            'receiver_name' => 'required|string|max:255',
            'receiver_telephone' => 'nullable|string|max:50',
            'receiver_email' => 'nullable|email',
            'montant' => 'required|numeric|min:0',
            'note' => 'nullable|string|max:500',
        ]);

        $zelle->update($validated);
        return redirect()->back()->with('success', 'Transfert mis à jour.');
    }

    public function destroy(ZelleTransfer $zelle)
    {
        $zelle->delete();
        return redirect()->back()->with('success', 'Transfert supprimé.');
    }

    public function export(Request $request)
    {
        $month = $request->month ?? Carbon::now()->format('Y-m');
        [$y, $m] = explode('-', $month);
        $rows = ZelleTransfer::whereMonth('date', $m)->whereYear('date', $y)->orderBy('date')->get();

        $csv = "Date,Expéditeur,Nom Dest,Téléphone Dest,Montant (USD),Note\n";
        foreach ($rows as $r) {
            $csv .= implode(',', [
                $r->date->format('Y-m-d'),
                "\"" . str_replace('"', '""', $r->sender_name) . "\"",
                "\"" . str_replace('"', '""', $r->receiver_name) . "\"",
                $r->receiver_telephone ?? '',
                $r->montant,
                "\"" . str_replace('"', '""', $r->note ?? '') . "\"",
            ]) . "\n";
        }

        $filename = "zelle_{$y}_{$m}.csv";
        return Response::streamDownload(function () use ($csv) { echo $csv; }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }
}
