<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\ColisController;
use App\Http\Controllers\CreditController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DebtController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\ZelleController;
use Illuminate\Support\Facades\Route;

Route::get('/', fn() => auth()->check() ? redirect()->route('dashboard') : redirect()->route('login'));

Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])->name('login.post');
});

Route::post('/logout', [AuthController::class, 'logout'])->name('logout')->middleware('auth');

Route::middleware('auth')->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

Route::prefix('zelle')->name('zelle.')->group(function () {
    Route::get('/', [ZelleController::class, 'index'])->name('index');
    Route::post('/', [ZelleController::class, 'store'])->name('store');
    Route::put('/{zelle}', [ZelleController::class, 'update'])->name('update');
    Route::delete('/{zelle}', [ZelleController::class, 'destroy'])->name('destroy');
    Route::get('/export', [ZelleController::class, 'export'])->name('export');
});

Route::prefix('colis')->name('colis.')->group(function () {
    Route::get('/', [ColisController::class, 'index'])->name('index');
    Route::post('/batch', [ColisController::class, 'createBatch'])->name('batch.create');
    Route::post('/', [ColisController::class, 'store'])->name('store');
    Route::put('/{colis}', [ColisController::class, 'update'])->name('update');
    Route::delete('/{colis}', [ColisController::class, 'destroy'])->name('destroy');
    Route::get('/export', [ColisController::class, 'export'])->name('export');
});

Route::prefix('debts')->name('debts.')->group(function () {
    Route::get('/', [DebtController::class, 'index'])->name('index');
    Route::post('/', [DebtController::class, 'store'])->name('store');
    Route::put('/{debt}', [DebtController::class, 'update'])->name('update');
    Route::delete('/{debt}', [DebtController::class, 'destroy'])->name('destroy');
    Route::post('/{debt}/pay', [DebtController::class, 'pay'])->name('pay');
    Route::get('/export', [DebtController::class, 'export'])->name('export');
});

Route::prefix('credits')->name('credits.')->group(function () {
    Route::get('/', [CreditController::class, 'index'])->name('index');
    Route::post('/', [CreditController::class, 'store'])->name('store');
    Route::put('/{credit}', [CreditController::class, 'update'])->name('update');
    Route::delete('/{credit}', [CreditController::class, 'destroy'])->name('destroy');
    Route::post('/{credit}/pay', [CreditController::class, 'pay'])->name('pay');
    Route::post('/{credit}/apply', [CreditController::class, 'apply'])->name('apply');
    Route::get('/export', [CreditController::class, 'export'])->name('export');
});

Route::prefix('orders')->name('orders.')->group(function () {
    Route::get('/', [OrderController::class, 'index'])->name('index');
    Route::post('/', [OrderController::class, 'store'])->name('store');
    Route::put('/{order}', [OrderController::class, 'update'])->name('update');
    Route::delete('/{order}', [OrderController::class, 'destroy'])->name('destroy');
    Route::get('/export', [OrderController::class, 'export'])->name('export');
});
});
