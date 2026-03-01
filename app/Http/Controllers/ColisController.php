<?php

namespace App\Http\Controllers;

use App\Models\Colis;
use App\Models\ColisBatch;
use App\Models\Debt;
use App\Services\ColisPriceService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Response;
use Inertia\Inertia;

class ColisController extends Controller
{
    public function index(Request $request)
    {
        $batches = ColisBatch::withCount('colis')->orderBy('batch_date', 'desc')->paginate(10);
        $selectedBatchId = $request->batch_id;

        $colis = collect();
        if ($selectedBatchId) {
            $colis = Colis::where('batch_id', $selectedBatchId)->orderBy('created_at', 'desc')->get();
        }

        $batch = $selectedBatchId ? ColisBatch::find($selectedBatchId) : null;

        return Inertia::render('Colis/Index', [
            'batches' => $batches,
            'colis' => $colis->values(),
            'selectedBatch' => $batch,
            'filters' => $request->only(['batch_id']),
        ]);
    }

    public function createBatch(Request $request)
    {
        $validated = $request->validate([
            'batch_date' => 'required|date',
        ]);
        $date = Carbon::parse($validated['batch_date']);
        $batch = ColisBatch::firstOrCreate(
            ['batch_date' => $date->format('Y-m-d')],
            ['label' => 'Colis du ' . $date->format('d/m/Y')]
        );
        return redirect()->route('colis.index', ['batch_id' => $batch->id])->with('success', 'Lot créé. Vous pouvez ajouter des colis.');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'batch_id' => 'required|exists:colis_batches,id',
            'client_name' => 'required|string|max:255',
            'client_telephone' => 'nullable|string|max:50',
            'tracking' => 'required|string|max:255',
            'poids' => 'required|numeric|min:0',
            'description' => 'nullable|string|max:500',
            'prix' => 'nullable|numeric|min:0',
            'statut' => 'required|in:dispo,livre',
            'payment_status' => 'required|in:non_payer,payer',
        ]);

        $prix = $validated['prix'] ?? ColisPriceService::calculatePrice(
            (float) $validated['poids'],
            $validated['description'] ?? ''
        );
        $validated['prix'] = $prix;

        $colis = Colis::create($validated);

        if ($validated['payment_status'] === 'non_payer') {
            Debt::create([
                'date' => now(),
                'client_name' => $validated['client_name'],
                'client_telephone' => $validated['client_telephone'],
                'amount_total' => $prix,
                'amount_paid' => 0,
                'type' => 'colis',
                'source_type' => 'colis',
                'source_id' => $colis->id,
                'status' => 'non_paye',
            ]);
        }

        return redirect()->back()->with('success', 'Colis enregistré.');
    }

    public function update(Request $request, Colis $colis)
    {
        $validated = $request->validate([
            'client_name' => 'required|string|max:255',
            'client_telephone' => 'nullable|string|max:50',
            'tracking' => 'required|string|max:255',
            'poids' => 'required|numeric|min:0',
            'description' => 'nullable|string|max:500',
            'prix' => 'required|numeric|min:0',
            'statut' => 'required|in:dispo,livre',
            'payment_status' => 'required|in:non_payer,payer',
        ]);

        $colis->update($validated);
        return redirect()->back()->with('success', 'Colis mis à jour.');
    }

    public function destroy(Colis $colis)
    {
        $colis->delete();
        return redirect()->back()->with('success', 'Colis supprimé.');
    }

    public function export(Request $request)
    {
        $batchId = $request->batch_id;
        $month = $request->month;

        if ($batchId) {
            $colis = Colis::where('batch_id', $batchId)->orderBy('created_at')->get();
            $batch = ColisBatch::find($batchId);
            $filename = 'colis_' . $batch->batch_date->format('Y_m_d') . '.csv';
        } else {
            [$y, $m] = $month ? explode('-', $month) : [Carbon::now()->year, Carbon::now()->month];
            $colis = Colis::whereHas('batch', fn($q) => $q->whereMonth('batch_date', $m)->whereYear('batch_date', $y))
                ->orderBy('created_at')->get();
            $filename = "colis_{$y}_{$m}.csv";
        }

        $csv = "Date lot,Client,Téléphone,Tracking,Poids,Description,Prix,Statut,Paiement\n";
        foreach ($colis as $c) {
            $csv .= implode(',', [
                $c->batch->batch_date->format('Y-m-d'),
                "\"" . str_replace('"', '""', $c->client_name) . "\"",
                $c->client_telephone ?? '',
                $c->tracking,
                $c->poids,
                "\"" . str_replace('"', '""', $c->description ?? '') . "\"",
                $c->prix,
                $c->statut,
                $c->payment_status,
            ]) . "\n";
        }

        return Response::streamDownload(function () use ($csv) { echo $csv; }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }
}
