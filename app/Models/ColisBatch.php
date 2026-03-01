<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ColisBatch extends Model
{
    protected $fillable = ['batch_date', 'label'];

    protected $casts = [
        'batch_date' => 'date',
    ];

    public function colis(): HasMany
    {
        return $this->hasMany(Colis::class, 'batch_id');
    }
}
