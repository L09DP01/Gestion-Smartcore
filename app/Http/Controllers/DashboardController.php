<?php

namespace App\Http\Controllers;

use App\Models\Colis;
use App\Models\Credit;
use App\Models\CreditPayment;
use App\Models\Debt;
use App\Models\DebtPayment;
use App\Models\Order;
use App\Models\ZelleTransfer;
use Carbon\Carbon;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        $now = Carbon::now();
        $monthStart = $now->copy()->startOfMonth();
        $monthEnd = $now->copy()->endOfMonth();

        $zelleMonthTotal = ZelleTransfer::whereBetween('date', [$monthStart, $monthEnd])->sum('montant');
        $zelleCount = ZelleTransfer::whereBetween('date', [$monthStart, $monthEnd])->count();
        $colisMonth = Colis::whereHas('batch', fn($q) => $q->whereBetween('batch_date', [$monthStart, $monthEnd]));
        $colisCount = $colisMonth->count();
        $colisPoids = round((float) $colisMonth->sum('poids'), 1);
        $debtTotalRemaining = Debt::whereIn('status', ['non_paye', 'partiel'])->get()->sum(fn($d) => $d->remaining);
        $creditTotalRemaining = Credit::whereIn('status', ['non_paye', 'partiel'])->get()->sum(fn($c) => $c->remaining);
        $ordersUnpaid = Order::whereIn('status', ['non_paye', 'partial']);
        $ordersUnpaidCount = $ordersUnpaid->count();
        $ordersUnpaidAmount = round((float) $ordersUnpaid->get()->sum(fn($o) => (float) $o->total - (float) $o->paid), 2);

        $recentActivity = $this->getRecentActivity();

        return Inertia::render('Dashboard', [
            'kpis' => [
                'zelle_month' => round($zelleMonthTotal, 2),
                'zelle_count' => $zelleCount,
                'colis_month' => $colisCount,
                'colis_poids' => $colisPoids,
                'debt_remaining' => round($debtTotalRemaining, 2),
                'credit_remaining' => round($creditTotalRemaining, 2),
                'orders_unpaid' => $ordersUnpaidCount,
                'orders_unpaid_amount' => $ordersUnpaidAmount,
            ],
            'recentActivity' => $recentActivity,
        ]);
    }

    private function getRecentActivity(): array
    {
        $activities = collect();

        ZelleTransfer::orderBy('created_at', 'desc')->limit(4)->get()->each(fn($z) => $activities->push([
            'type' => 'zelle', 'label' => 'Zelle ajouté', 'ts' => $z->created_at->timestamp,
            'date' => $z->created_at->format('Y-m-d H:i'),
            'detail' => $z->sender_name . ' → ' . $z->receiver_name . ' : ' . $z->montant . ' $',
        ]));
        Colis::with('batch')->orderBy('created_at', 'desc')->limit(3)->get()->each(fn($c) => $activities->push([
            'type' => 'colis', 'label' => 'Colis ajouté', 'ts' => $c->created_at->timestamp,
            'date' => $c->created_at->format('Y-m-d H:i'),
            'detail' => $c->client_name . ' - ' . $c->tracking,
        ]));
        DebtPayment::with('debt')->orderBy('date', 'desc')->limit(3)->get()->each(fn($p) => $activities->push([
            'type' => 'debt', 'label' => 'Paiement dette', 'ts' => $p->date->timestamp,
            'date' => $p->date->format('Y-m-d H:i'),
            'detail' => ($p->debt?->client_name ?? 'N/A') . ' : ' . $p->amount . ' $',
        ]));
        CreditPayment::with('credit')->orderBy('date', 'desc')->limit(3)->get()->each(fn($p) => $activities->push([
            'type' => 'credit', 'label' => 'Paiement crédit', 'ts' => $p->date->timestamp,
            'date' => $p->date->format('Y-m-d H:i'),
            'detail' => ($p->credit?->client_name ?? 'N/A') . ' : ' . $p->amount . ' $',
        ]));
        Order::orderBy('created_at', 'desc')->limit(3)->get()->each(fn($o) => $activities->push([
            'type' => 'order', 'label' => 'Commande créée', 'ts' => $o->created_at->timestamp,
            'date' => $o->created_at->format('Y-m-d H:i'),
            'detail' => $o->client_name . ' : ' . $o->total . ' $',
        ]));

        return $activities->sortByDesc('ts')->take(10)->values()->all();
    }
}
