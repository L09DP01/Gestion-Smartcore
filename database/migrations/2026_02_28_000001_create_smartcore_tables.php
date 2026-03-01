<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('clients', function (Blueprint $table) {
            $table->id();
            $table->string('nom');
            $table->string('telephone')->nullable();
            $table->string('email')->nullable();
            $table->timestamps();
        });

        Schema::create('zelle_transfers', function (Blueprint $table) {
            $table->id();
            $table->date('date');
            $table->string('sender_name');
            $table->string('sender_telephone')->nullable();
            $table->string('sender_email')->nullable();
            $table->string('receiver_name');
            $table->string('receiver_telephone')->nullable();
            $table->string('receiver_email')->nullable();
            $table->decimal('montant', 12, 2);
            $table->string('note')->nullable();
            $table->timestamps();
        });

        Schema::create('colis_batches', function (Blueprint $table) {
            $table->id();
            $table->date('batch_date');
            $table->string('label')->nullable();
            $table->timestamps();
        });

        Schema::create('colis', function (Blueprint $table) {
            $table->id();
            $table->foreignId('batch_id')->constrained('colis_batches')->onDelete('cascade');
            $table->string('client_name');
            $table->string('client_telephone')->nullable();
            $table->string('tracking');
            $table->decimal('poids', 8, 2);
            $table->string('description')->nullable();
            $table->decimal('prix', 12, 2);
            $table->string('statut')->default('dispo'); // dispo, livré
            $table->string('payment_status')->default('non_payer'); // non_payer, payer
            $table->timestamps();
        });

        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('client_name');
            $table->string('client_telephone')->nullable();
            $table->decimal('total', 12, 2);
            $table->decimal('paid', 12, 2)->default(0);
            $table->string('status')->default('non_paye'); // paye, partial, non_paye
            $table->timestamps();
        });

        Schema::create('order_images', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->onDelete('cascade');
            $table->string('image_path');
            $table->timestamps();
        });

        Schema::create('debts', function (Blueprint $table) {
            $table->id();
            $table->date('date');
            $table->string('client_name');
            $table->string('client_telephone')->nullable();
            $table->decimal('amount_total', 12, 2);
            $table->decimal('amount_paid', 12, 2)->default(0);
            $table->string('type')->default('autre'); // commande, colis, autre
            $table->string('source_type')->nullable();
            $table->unsignedBigInteger('source_id')->nullable();
            $table->string('status')->default('non_paye'); // non_paye, partiel, paye
            $table->timestamps();
        });

        Schema::create('debt_payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('debt_id')->constrained()->onDelete('cascade');
            $table->date('date');
            $table->decimal('amount', 12, 2);
            $table->string('method')->nullable();
            $table->string('note')->nullable();
            $table->timestamps();
        });

        Schema::create('credits', function (Blueprint $table) {
            $table->id();
            $table->date('date');
            $table->string('client_name');
            $table->string('client_telephone')->nullable();
            $table->decimal('amount_total', 12, 2);
            $table->decimal('amount_paid', 12, 2)->default(0);
            $table->string('type')->default('autre'); // remboursement, reduction, erreur, autre
            $table->string('status')->default('non_paye'); // non_paye, partiel, paye
            $table->timestamps();
        });

        Schema::create('credit_payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('credit_id')->constrained()->onDelete('cascade');
            $table->date('date');
            $table->decimal('amount', 12, 2);
            $table->string('note')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('credit_payments');
        Schema::dropIfExists('credits');
        Schema::dropIfExists('debt_payments');
        Schema::dropIfExists('debts');
        Schema::dropIfExists('order_images');
        Schema::dropIfExists('orders');
        Schema::dropIfExists('colis');
        Schema::dropIfExists('colis_batches');
        Schema::dropIfExists('zelle_transfers');
        Schema::dropIfExists('clients');
    }
};
