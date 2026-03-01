<?php

namespace App\Http\Controllers;

use App\Models\Debt;
use App\Models\Order;
use App\Models\OrderImage;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Response;
use Inertia\Inertia;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $query = Order::with('images')->orderBy('created_at', 'desc');

        if ($request->search) {
            $s = $request->search;
            $query->where('client_name', 'like', "%{$s}%");
        }
        if ($request->status) {
            $query->where('status', $request->status);
        }

        $orders = $query->paginate(15)->withQueryString();

        return Inertia::render('Order/Index', [
            'orders' => $orders,
            'filters' => $request->only(['search', 'status']),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'client_name' => 'required|string|max:255',
            'client_telephone' => 'nullable|string|max:50',
            'total' => 'required|numeric|min:0',
            'paid' => 'nullable|numeric|min:0',
        ]);

        $paid = (float) ($validated['paid'] ?? 0);
        $total = (float) $validated['total'];
        $status = $paid >= $total ? 'paye' : ($paid > 0 ? 'partial' : 'non_paye');

        $order = Order::create([
            'client_name' => $validated['client_name'],
            'client_telephone' => $validated['client_telephone'] ?? null,
            'total' => $total,
            'paid' => $paid,
            'status' => $status,
        ]);

        if ($request->hasFile('images')) {
            foreach ($request->file('images') as $i => $file) {
                if ($i >= 5) break;
                $path = $file->store('orders/' . $order->id, 'public');
                OrderImage::create(['order_id' => $order->id, 'image_path' => $path]);
            }
        }

        $remaining = $total - $paid;
        if ($remaining > 0) {
            Debt::create([
                'date' => now(),
                'client_name' => $validated['client_name'],
                'client_telephone' => $validated['client_telephone'] ?? null,
                'amount_total' => $remaining,
                'amount_paid' => 0,
                'type' => 'commande',
                'source_type' => 'order',
                'source_id' => $order->id,
                'status' => 'non_paye',
            ]);
        }

        return redirect()->back()->with('success', 'Commande enregistrée.');
    }

    public function update(Request $request, Order $order)
    {
        $validated = $request->validate([
            'client_name' => 'required|string|max:255',
            'client_telephone' => 'nullable|string|max:50',
            'total' => 'required|numeric|min:0',
            'paid' => 'required|numeric|min:0',
        ]);

        $paid = (float) $validated['paid'];
        $total = (float) $validated['total'];
        $oldRemaining = $order->remaining;
        $newRemaining = max(0, $total - $paid);

        $order->update([
            'client_name' => $validated['client_name'],
            'client_telephone' => $validated['client_telephone'] ?? null,
            'total' => $total,
            'paid' => $paid,
            'status' => $paid >= $total ? 'paye' : ($paid > 0 ? 'partial' : 'non_paye'),
        ]);

        $debt = Debt::where('source_type', 'order')->where('source_id', $order->id)->first();
        if ($newRemaining > 0) {
            if ($debt) {
                $debt->update([
                    'amount_total' => $newRemaining,
                    'client_name' => $validated['client_name'],
                    'client_telephone' => $validated['client_telephone'] ?? null,
                ]);
            } else {
                Debt::create([
                    'date' => now(),
                    'client_name' => $validated['client_name'],
                    'client_telephone' => $validated['client_telephone'] ?? null,
                    'amount_total' => $newRemaining,
                    'amount_paid' => 0,
                    'type' => 'commande',
                    'source_type' => 'order',
                    'source_id' => $order->id,
                    'status' => 'non_paye',
                ]);
            }
        } elseif ($debt) {
            $debt->delete();
        }

        if ($request->hasFile('images')) {
            $existing = $order->images()->count();
            foreach ($request->file('images') as $i => $file) {
                if ($existing + $i >= 5) break;
                $path = $file->store('orders/' . $order->id, 'public');
                OrderImage::create(['order_id' => $order->id, 'image_path' => $path]);
            }
        }

        return redirect()->back()->with('success', 'Commande mise à jour.');
    }

    public function destroy(Order $order)
    {
        foreach ($order->images as $img) {
            Storage::disk('public')->delete($img->image_path);
        }
        Debt::where('source_type', 'order')->where('source_id', $order->id)->delete();
        $order->delete();
        return redirect()->back()->with('success', 'Commande supprimée.');
    }

    public function export(Request $request)
    {
        $query = Order::orderBy('created_at', 'desc');
        if ($request->month) {
            [$y, $m] = explode('-', $request->month);
            $query->whereMonth('created_at', $m)->whereYear('created_at', $y);
        }
        $orders = $query->get();

        $csv = "Date,Client,Téléphone,Total,Payé,Reste,Statut\n";
        foreach ($orders as $o) {
            $csv .= implode(',', [
                $o->created_at->format('Y-m-d'),
                "\"" . str_replace('"', '""', $o->client_name) . "\"",
                $o->client_telephone ?? '',
                $o->total,
                $o->paid,
                $o->remaining,
                $o->status,
            ]) . "\n";
        }

        $month = $request->month ?? Carbon::now()->format('Y-m');
        $filename = "commandes_{$month}.csv";
        return Response::streamDownload(function () use ($csv) { echo $csv; }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }
}
