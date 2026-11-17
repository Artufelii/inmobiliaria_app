<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePropertyRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:120'],
            'description' => ['required', 'string', 'max:2000'],
            'operation' => ['required', Rule::in(['venta', 'renta'])],
            'property_type' => ['required', 'string', Rule::in(config('inmobiliaria.property_types'))],
            'price' => ['required', 'numeric', 'min:0', 'max:9999999999'],
            'location' => ['required', 'string', 'max:150'],
            'bedrooms' => ['nullable', 'integer', 'min:0', 'max:50'],
            'bathrooms' => ['nullable', 'integer', 'min:0', 'max:50'],
            'area' => ['nullable', 'integer', 'min:0', 'max:100000'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
        ];
    }

    public function messages(): array
    {
        return [
            'title.required' => 'Escribe un título para la propiedad.',
            'title.max' => 'El título es demasiado largo.',
            'description.required' => 'Escribe una descripción.',
            'description.max' => 'La descripción es demasiado larga.',
            'operation.required' => 'Selecciona si es venta o renta.',
            'operation.in' => 'La operación debe ser venta o renta.',
            'property_type.required' => 'Selecciona el tipo de inmueble.',
            'property_type.in' => 'Selecciona un tipo de inmueble válido.',
            'price.required' => 'Escribe el precio.',
            'price.numeric' => 'El precio debe ser un número.',
            'price.min' => 'El precio no puede ser negativo.',
            'location.required' => 'Escribe la ubicación.',
            'bedrooms.integer' => 'Las recámaras deben ser un número entero.',
            'bathrooms.integer' => 'Los baños deben ser un número entero.',
            'area.integer' => 'La superficie debe ser un número entero.',
            'image.image' => 'El archivo debe ser una imagen.',
            'image.mimes' => 'La imagen debe ser JPG, PNG o WEBP.',
            'image.max' => 'La imagen no puede pesar más de 4 MB.',
        ];
    }
}
