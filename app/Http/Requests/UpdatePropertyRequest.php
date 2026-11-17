<?php

namespace App\Http\Requests;

class UpdatePropertyRequest extends StorePropertyRequest
{
    /**
     * Mismas reglas que al crear, más la opción de quitar la imagen actual.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return array_merge(parent::rules(), [
            'remove_image' => ['nullable', 'boolean'],
        ]);
    }

    public function messages(): array
    {
        return array_merge(parent::messages(), [
            'remove_image.boolean' => 'La opción de eliminar la imagen no es válida.',
        ]);
    }
}
