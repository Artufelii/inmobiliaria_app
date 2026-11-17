<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Visit extends Model
{
    protected $fillable = [
        'property_id',
        'path',
    ];

    /**
     * El inmueble visitado. Es null cuando la visita es a la página principal.
     */
    public function property(): BelongsTo
    {
        return $this->belongsTo(Property::class);
    }
}
