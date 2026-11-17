<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreRoleRequest;
use App\Http\Requests\UpdateRoleRequest;
use App\Models\Permission;
use App\Models\Role;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class RoleController extends Controller
{
    /**
     * Lista los roles con sus permisos y el catálogo completo de permisos.
     */
    public function index(): JsonResponse
    {
        return response()->json([
            'roles' => Role::query()
                ->with('permissions')
                ->withCount('users')
                ->orderBy('name')
                ->get(),
            'permissions' => Permission::query()->orderBy('name')->get(),
        ]);
    }

    /**
     * Crea un rol y le asigna los permisos seleccionados.
     */
    public function store(StoreRoleRequest $request): JsonResponse
    {
        $data = $request->validated();

        $role = Role::create([
            'name' => $data['name'],
            'slug' => $data['slug'],
        ]);

        $role->permissions()->sync($data['permissions']);

        return response()->json($role->load('permissions')->loadCount('users'), 201);
    }

    /**
     * Actualiza un rol y sus permisos.
     */
    public function update(UpdateRoleRequest $request, Role $role): JsonResponse
    {
        $data = $request->validated();

        if ($role->slug === 'admin' && ! $request->user()->hasRole('admin')) {
            abort(403, 'Solo un administrador puede modificar el rol administrador.');
        }

        if (
            ! $request->user()->hasRole('admin')
            && $role->users()->where('users.id', $request->user()->id)->exists()
        ) {
            abort(403, 'No puedes modificar un rol que tienes asignado.');
        }

        if ($role->slug === 'admin' && $data['slug'] !== 'admin') {
            abort(422, 'El rol administrador no puede cambiar su identificador.');
        }

        $role->update([
            'name' => $data['name'],
            'slug' => $data['slug'],
        ]);

        $role->permissions()->sync($data['permissions']);

        return response()->json($role->load('permissions')->loadCount('users'));
    }

    /**
     * Elimina un rol que no esté asignado a usuarios ni sea el rol administrador.
     */
    public function destroy(Request $request, Role $role): Response
    {
        if ($role->slug === 'admin' && ! $request->user()->hasRole('admin')) {
            abort(403, 'Solo un administrador puede eliminar el rol administrador.');
        }

        if ($role->slug === 'admin') {
            abort(422, 'El rol administrador no se puede eliminar.');
        }

        if ($role->users()->exists()) {
            abort(422, 'Este rol está asignado a uno o más usuarios. Reasígnalos antes de eliminarlo.');
        }

        $role->delete();

        return response()->noContent();
    }
}
