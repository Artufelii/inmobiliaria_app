<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

class Property extends Model
{
    protected $fillable = [
        'title',
        'description',
        'operation',
        'property_type',
        'price',
        'location',
        'bedrooms',
        'bathrooms',
        'area',
        'image_url',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'bedrooms' => 'integer',
            'bathrooms' => 'integer',
            'area' => 'integer',
        ];
    }

    /**
     * Las visitas registradas para este inmueble.
     */
    public function visits(): HasMany
    {
        return $this->hasMany(Visit::class);
    }

    /**
     * Devuelve una URL lista para usar en el navegador.
     *
     * Las imágenes subidas se guardan como "properties/archivo.jpg" y las
     * imágenes de ejemplo como "/images/properties/casa-1.svg".
     */
    public function getImageUrlAttribute(?string $value): ?string
    {
        if (! $value) {
            return null;
        }

        if (str_starts_with($value, 'http') || str_starts_with($value, '/')) {
            return $value;
        }

        return Storage::disk('public')->url($value);
    }
}
