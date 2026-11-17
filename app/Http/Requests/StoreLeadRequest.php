<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreLeadRequest extends FormRequest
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
            'phone' => ['required', 'string', 'max:30'],
            'subject' => ['required', 'string', Rule::in(config('inmobiliaria.services'))],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Escribe tu nombre completo.',
            'name.max' => 'El nombre es demasiado largo.',
            'email.required' => 'Escribe tu correo electrónico.',
            'email.email' => 'Escribe un correo electrónico válido.',
            'phone.required' => 'Escribe tu número de contacto.',
            'phone.max' => 'El número de contacto es demasiado largo.',
            'subject.required' => 'Selecciona un servicio.',
            'subject.in' => 'Selecciona uno de los servicios disponibles.',
        ];
    }
}
