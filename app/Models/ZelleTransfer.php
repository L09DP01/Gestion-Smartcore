<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ZelleTransfer extends Model
{
    protected $fillable = [
        'date', 'sender_name', 'sender_telephone', 'sender_email',
        'receiver_name', 'receiver_telephone', 'receiver_email',
        'montant', 'note'
    ];

    protected $casts = [
        'date' => 'date',
        'montant' => 'decimal:2',
    ];
}
