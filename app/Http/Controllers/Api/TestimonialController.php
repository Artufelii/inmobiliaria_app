<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTestimonialRequest;
use App\Models\Testimonial;
use Illuminate\Http\JsonResponse;

class TestimonialController extends Controller
{
    /**
     * Lista los testimonios aprobados para la página principal.
     */
    public function index(): JsonResponse
    {
        $testimonials = Testimonial::query()
            ->approved()
            ->whereNotNull('published_at')
            ->latest('published_at')
            ->limit(12)
            ->get(['id', 'name', 'service', 'rating', 'comment', 'published_at']);

        return response()->json($testimonials);
    }

    /**
     * Guarda un testimonio nuevo; queda pendiente de aprobación.
     */
    public function store(StoreTestimonialRequest $request): JsonResponse
    {
        // Honeypot: si un bot rellena el campo oculto, simulamos éxito sin guardar.
        if ($request->filled('website')) {
            return response()->json([
                'message' => '¡Gracias! Revisaremos tu testimonio y lo publicaremos pronto.',
            ], 201);
        }

        $data = $request->validated();

        Testimonial::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'phone' => $data['phone'] ?? null,
            'service' => $data['service'],
            'rating' => $data['rating'],
            'comment' => $data['comment'],
            'status' => 'pendiente',
            'consent_at' => now(),
        ]);

        return response()->json([
            'message' => '¡Gracias! Revisaremos tu testimonio y lo publicaremos pronto.',
        ], 201);
    }
}
