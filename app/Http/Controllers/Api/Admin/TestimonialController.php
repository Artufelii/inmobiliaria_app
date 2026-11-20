<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Testimonial;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Validation\Rule;

class TestimonialController extends Controller
{
    /**
     * Lista los testimonios para moderación, con filtro opcional por estado.
     */
    public function index(Request $request): JsonResponse
    {
        $data = $request->validate([
            'status' => [
                'nullable',
                Rule::in(array_keys(config('inmobiliaria.testimonial_statuses'))),
            ],
        ]);

        $testimonials = Testimonial::query()
            ->when(
                $data['status'] ?? null,
                fn ($query, $status) => $query->where('status', $status)
            )
            ->latest()
            ->get();

        return response()->json($testimonials);
    }

    /**
     * Actualiza un testimonio y gestiona su publicación.
     */
    public function update(Request $request, Testimonial $testimonial): JsonResponse
    {
        $data = $request->validate([
            'status' => [
                'sometimes',
                Rule::in(array_keys(config('inmobiliaria.testimonial_statuses'))),
            ],
            'name' => ['sometimes', 'string', 'max:120'],
            'service' => [
                'sometimes',
                Rule::in(array_keys(config('inmobiliaria.testimonial_services'))),
            ],
            'rating' => ['sometimes', 'integer', 'min:1', 'max:5'],
            'comment' => ['sometimes', 'string', 'min:20', 'max:1000'],
        ], [
            'status.in' => 'Selecciona un estado válido.',
            'service.in' => 'Selecciona un servicio válido.',
            'rating.min' => 'La calificación debe estar entre 1 y 5 estrellas.',
            'rating.max' => 'La calificación debe estar entre 1 y 5 estrellas.',
            'comment.min' => 'El comentario debe tener al menos 20 caracteres.',
            'comment.max' => 'El comentario es demasiado largo (máximo 1000 caracteres).',
        ]);

        if (($data['status'] ?? null) === 'aprobado' && ! $testimonial->published_at) {
            $data['published_at'] = now();
        }

        if (isset($data['status']) && $data['status'] !== 'aprobado') {
            $data['published_at'] = null;
        }

        $testimonial->update($data);

        return response()->json($testimonial->fresh());
    }

    /**
     * Elimina un testimonio.
     */
    public function destroy(Testimonial $testimonial): Response
    {
        $testimonial->delete();

        return response()->noContent();
    }
}
