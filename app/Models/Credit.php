<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Credit extends Model
{
    protected $fillable = [
        'date', 'client_name', 'client_telephone', 'amount_total',
        'amount_paid', 'type', 'status'
    ];

    protected $casts = [
        'date' => 'date',
        'amount_total' => 'decimal:2',
        'amount_paid' => 'decimal:2',
    ];

    public function payments(): HasMany
    {
        return $this->hasMany(CreditPayment::class);
    }

    public function getRemainingAttribute(): float
    {
        return max(0, (float) $this->amount_total - (float) $this->amount_paid);
    }
}
