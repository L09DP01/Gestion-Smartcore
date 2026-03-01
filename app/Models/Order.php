<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Order extends Model
{
    protected $fillable = ['client_name', 'client_telephone', 'total', 'paid', 'status'];

    protected $casts = [
        'total' => 'decimal:2',
        'paid' => 'decimal:2',
    ];

    public function images(): HasMany
    {
        return $this->hasMany(OrderImage::class);
    }

    public function getRemainingAttribute(): float
    {
        return max(0, (float) $this->total - (float) $this->paid);
    }
}
