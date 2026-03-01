<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Colis extends Model
{
    protected $fillable = [
        'batch_id', 'client_name', 'client_telephone', 'tracking',
        'poids', 'description', 'prix', 'statut', 'payment_status'
    ];

    protected $casts = [
        'poids' => 'decimal:2',
        'prix' => 'decimal:2',
    ];

    public function batch(): BelongsTo
    {
        return $this->belongsTo(ColisBatch::class, 'batch_id');
    }
}
