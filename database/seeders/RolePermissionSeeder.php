<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Role;
use App\Models\Permission;

class RolePermissionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $permissions = [
            'properties.view' => 'Ver propiedades',
            'properties.create' => 'Crear propiedades',
            'properties.update' => 'Editar propiedades',
            'properties.delete' => 'Eliminar propiedades',

            'leads.view' => 'Ver embudo de ventas',
            'leads.update' => 'Actualizar contactos',

            'stats.view' => 'Ver estadísticas',

            'testimonials.view' => 'Ver testimonios',
            'testimonials.update' => 'Moderar testimonios',
            'testimonials.delete' => 'Eliminar testimonios',

            'users.view' => 'Ver usuarios',
            'users.create' => 'Crear usuarios',
            'users.update' => 'Editar usuarios',
            'users.delete' => 'Eliminar usuarios',

            'roles.view' => 'Ver roles',
            'roles.manage' => 'Gestionar roles y permisos',
        ];

        foreach ($permissions as $slug => $name) {
            Permission::updateOrCreate(
                ['slug' => $slug],
                ['name' => $name]
            );
        }

        $roles = [
            'admin' => [
                'name' => 'Administrador',
                'permissions' => array_keys($permissions),
            ],
            'agente' => [
                'name' => 'Agente',
                'permissions' => [
                    'properties.view',
                    'properties.update',
                    'leads.view',
                    'leads.update',
                    'stats.view',
                    'testimonials.view',
                    'testimonials.update',
                ],
            ],
            'editor' => [
                'name' => 'Editor de propiedades',
                'permissions' => [
                    'properties.view',
                    'properties.create',
                    'properties.update',
                    'properties.delete',
                ],
            ],
            'consulta' => [
                'name' => 'Consulta',
                'permissions' => [
                    'properties.view',
                    'leads.view',
                    'stats.view',
                    'testimonials.view',
                ],
            ],
        ];

        foreach ($roles as $slug => $data) {
            $role = Role::updateOrCreate(
                ['slug' => $slug],
                ['name' => $data['name']]
            );

            $role->permissions()->sync(
                Permission::whereIn('slug', $data['permissions'])->pluck('id')
            );
        }

    }
}
