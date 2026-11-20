<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class Testimonial extends Model
{
    protected $fillable = [
        'name',
        'email',
        'phone',
        'service',
        'rating',
        'comment',
        'status',
        'consent_at',
        'published_at',
    ];

    protected function casts(): array
    {
        return [
            'rating' => 'integer',
            'consent_at' => 'datetime',
            'published_at' => 'datetime',
        ];
    }

    /**
     * Testimonios aprobados, listos para mostrarse en el sitio.
     */
    public function scopeApproved(Builder $query): Builder
    {
        return $query->where('status', 'aprobado');
    }
}
