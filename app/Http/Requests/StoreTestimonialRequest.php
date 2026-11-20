<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreTestimonialRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:150'],
            'phone' => ['nullable', 'string', 'max:30'],
            'service' => [
                'required',
                'string',
                Rule::in(array_keys(config('inmobiliaria.testimonial_services'))),
            ],
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
            'comment' => ['required', 'string', 'min:20', 'max:1000'],
            'accepted' => ['required', 'accepted'],
            'website' => ['nullable', 'string', 'max:255'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Escribe tu nombre.',
            'name.max' => 'El nombre es demasiado largo.',
            'email.required' => 'Escribe tu correo electrónico.',
            'email.email' => 'Escribe un correo electrónico válido.',
            'email.max' => 'El correo electrónico es demasiado largo.',
            'phone.max' => 'El número de contacto es demasiado largo.',
            'service.required' => 'Selecciona el servicio que recibiste.',
            'service.in' => 'Selecciona uno de los servicios disponibles.',
            'rating.required' => 'Selecciona una calificación.',
            'rating.min' => 'La calificación debe estar entre 1 y 5 estrellas.',
            'rating.max' => 'La calificación debe estar entre 1 y 5 estrellas.',
            'comment.required' => 'Escribe tu comentario.',
            'comment.min' => 'Cuéntanos un poco más: mínimo 20 caracteres.',
            'comment.max' => 'El comentario es demasiado largo (máximo 1000 caracteres).',
            'accepted.required' => 'Debes aceptar que publiquemos tu testimonio.',
            'accepted.accepted' => 'Debes aceptar que publiquemos tu testimonio.',
        ];
    }
}
