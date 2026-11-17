<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreUserRequest;
use App\Http\Requests\UpdateUserRequest;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class UserController extends Controller
{
    /**
     * Lista los usuarios del dashboard junto con sus roles.
     */
    public function index(): JsonResponse
    {
        $users = User::query()
            ->with('roles')
            ->orderBy('name')
            ->get()
            ->map(fn (User $user) => $this->serialize($user));

        return response()->json($users);
    }

    /**
     * Crea un usuario y le asigna los roles seleccionados.
     */
    public function store(StoreUserRequest $request): JsonResponse
    {
        $data = $request->validated();

        $this->guardAdminRoleAssignment($request, $data['roles']);

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => $data['password'],
        ]);

        $user->roles()->sync($data['roles']);

        return response()->json($this->serialize($user->load('roles')), 201);
    }

    /**
     * Actualiza los datos del usuario y sus roles.
     */
    public function update(UpdateUserRequest $request, User $user): JsonResponse
    {
        $data = $request->validated();

        $this->guardAdminTarget($request, $user);
        $this->guardAdminRoleAssignment($request, $data['roles']);
        $this->guardSelfRoleChange($request, $user, $data['roles']);
        $this->guardLastAdministrator($user, $data['roles']);

        $user->fill([
            'name' => $data['name'],
            'email' => $data['email'],
        ]);

        if (! empty($data['password'])) {
            $user->password = $data['password'];
        }

        $user->save();
        $user->roles()->sync($data['roles']);

        return response()->json($this->serialize($user->load('roles')));
    }

    /**
     * Elimina un usuario, protegiendo la cuenta propia y el último administrador.
     */
    public function destroy(Request $request, User $user): Response
    {
        if ($request->user()->is($user)) {
            abort(422, 'No puedes eliminar tu propia cuenta.');
        }

        $this->guardAdminTarget($request, $user);

        if ($user->hasRole('admin') && $this->administratorCount() <= 1) {
            abort(422, 'No puedes eliminar al último administrador.');
        }

        $user->delete();

        return response()->noContent();
    }

    /**
     * Solo un administrador puede modificar o eliminar a otro administrador.
     */
    private function guardAdminTarget(Request $request, User $user): void
    {
        if ($user->hasRole('admin') && ! $request->user()->hasRole('admin')) {
            abort(403, 'Solo un administrador puede modificar a otro administrador.');
        }
    }

    /**
     * Solo un administrador puede asignar el rol administrador.
     *
     * @param  array<int, int|string>  $roleIds
     */
    private function guardAdminRoleAssignment(Request $request, array $roleIds): void
    {
        if ($request->user()->hasRole('admin')) {
            return;
        }

        $adminRole = Role::where('slug', 'admin')->first();

        $assignsAdmin = $adminRole && in_array(
            (int) $adminRole->id,
            array_map('intval', $roleIds),
            true
        );

        if ($assignsAdmin) {
            abort(403, 'Solo un administrador puede asignar el rol administrador.');
        }
    }

    /**
     * Un usuario que no es administrador no puede cambiar sus propios roles.
     *
     * @param  array<int, int|string>  $roleIds
     */
    private function guardSelfRoleChange(Request $request, User $user, array $roleIds): void
    {
        if (! $request->user()->is($user) || $request->user()->hasRole('admin')) {
            return;
        }

        $current = $user->roles()
            ->pluck('roles.id')
            ->map(fn ($id) => (int) $id)
            ->sort()
            ->values()
            ->all();

        $requested = collect($roleIds)
            ->map(fn ($id) => (int) $id)
            ->sort()
            ->values()
            ->all();

        if ($current !== $requested) {
            abort(403, 'No puedes cambiar tus propios roles.');
        }
    }

    /**
     * Evita que el último administrador pierda ese rol.
     *
     * @param  array<int, int|string>  $roleIds
     */
    private function guardLastAdministrator(User $user, array $roleIds): void
    {
        if (! $user->hasRole('admin')) {
            return;
        }

        $adminRole = Role::where('slug', 'admin')->first();

        if (! $adminRole) {
            return;
        }

        $keepsAdminRole = in_array(
            (int) $adminRole->id,
            array_map('intval', $roleIds),
            true
        );

        if (! $keepsAdminRole && $this->administratorCount() <= 1) {
            abort(422, 'Debe existir al menos un administrador.');
        }
    }

    private function administratorCount(): int
    {
        return User::whereHas('roles', fn ($query) => $query->where('slug', 'admin'))->count();
    }

    /**
     * Da forma a un usuario para el dashboard.
     *
     * @return array<string, mixed>
     */
    private function serialize(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'created_at' => $user->created_at,
            'roles' => $user->roles
                ->map(fn (Role $role) => [
                    'id' => $role->id,
                    'name' => $role->name,
                    'slug' => $role->slug,
                ])
                ->values(),
        ];
    }
}
