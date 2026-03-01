<?php

namespace App\Services;

class ColisPriceService
{
    public static function calculatePrice(float $poids, ?string $description = ''): float
    {
        $desc = strtolower($description ?? '');
        
        if (str_contains($desc, 'iphone 17') || str_contains($desc, 'iphone 17 pro')) {
            return 120;
        }
        if (str_contains($desc, 'iphone 16') || str_contains($desc, 'iphone 16 pro')) {
            return 80;
        }
        if (str_contains($desc, 'iphone 15') || str_contains($desc, 'iphone 15 pro')) {
            return 60;
        }
        if (str_contains($desc, 'laptop') || str_contains($desc, 'ordinateur')) {
            return 50;
        }
        if (str_contains($desc, 'iphone') || str_contains($desc, 'telephone') || str_contains($desc, 'téléphone')) {
            return 45;
        }
        
        return round($poids * 4.5, 2);
    }
}
