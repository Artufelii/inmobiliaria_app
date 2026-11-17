<?php

namespace App\Http\Requests;

use App\Models\Role;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateRoleRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $role = $this->route('role');
        $roleId = $role instanceof Role ? $role->getKey() : $role;

        return [
            'name' => ['required', 'string', 'max:80'],
            'slug' => [
                'required',
                'string',
                'max:80',
                'alpha_dash',
                Rule::unique('roles', 'slug')->ignore($roleId),
            ],
            'permissions' => ['required', 'array', 'min:1'],
            'permissions.*' => ['integer', 'exists:permissions,id'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Escribe el nombre del rol.',
            'name.max' => 'El nombre del rol es demasiado largo.',
            'slug.required' => 'Escribe el identificador del rol.',
            'slug.max' => 'El identificador es demasiado largo.',
            'slug.alpha_dash' => 'El identificador solo puede tener letras, números, guiones y guiones bajos.',
            'slug.unique' => 'Ya existe un rol con ese identificador.',
            'permissions.required' => 'Selecciona al menos un permiso.',
            'permissions.array' => 'Los permisos deben enviarse como una lista.',
            'permissions.min' => 'Selecciona al menos un permiso.',
            'permissions.*.integer' => 'Uno de los permisos seleccionados no es válido.',
            'permissions.*.exists' => 'Uno de los permisos seleccionados no existe.',
        ];
    }
}
