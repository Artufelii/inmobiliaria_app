<?php

namespace Database\Seeders;

use App\Models\Testimonial;
use Illuminate\Database\Seeder;

class TestimonialSeeder extends Seeder
{
    public function run(): void
    {
        $testimonials = [
            [
                'name' => 'Mariana Torres',
                'email' => 'mariana.torres@example.com',
                'phone' => '33 1234 5678',
                'service' => 'compra',
                'rating' => 5,
                'comment' => 'Encontramos la casa que buscábamos y nos acompañaron en cada paso. Siempre respondieron nuestras dudas con paciencia y claridad.',
                'status' => 'aprobado',
                'consent_at' => now()->subDays(14),
                'published_at' => now()->subDays(12),
            ],
            [
                'name' => 'Jorge y Paola Ramírez',
                'email' => 'jorge.ramirez@example.com',
                'phone' => '33 8765 4321',
                'service' => 'renta',
                'rating' => 5,
                'comment' => 'Rentamos un departamento en tiempo récord. El proceso fue ordenado y nos explicaron el contrato antes de firmar.',
                'status' => 'aprobado',
                'consent_at' => now()->subDays(24),
                'published_at' => now()->subDays(21),
            ],
            [
                'name' => 'Carlos Mendoza',
                'email' => 'carlos.mendoza@example.com',
                'phone' => '33 2468 1357',
                'service' => 'venta',
                'rating' => 5,
                'comment' => 'Vendí mi casa con ellos y la experiencia fue muy profesional. Se encargaron de las visitas y de negociar un precio justo.',
                'status' => 'aprobado',
                'consent_at' => now()->subDays(38),
                'published_at' => now()->subDays(35),
            ],
            [
                'name' => 'Lucía Fernández',
                'email' => 'lucia.fernandez@example.com',
                'phone' => null,
                'service' => 'administracion',
                'rating' => 4,
                'comment' => 'Administran mi propiedad desde hace un año. Me mantienen informada de cada renta y resuelven los detalles con los inquilinos.',
                'status' => 'aprobado',
                'consent_at' => now()->subDays(52),
                'published_at' => now()->subDays(50),
            ],
            [
                'name' => 'Andrés Salinas',
                'email' => 'andres.salinas@example.com',
                'phone' => '33 1357 2468',
                'service' => 'compra',
                'rating' => 5,
                'comment' => 'Compré mi primer departamento. Me ayudaron a comparar opciones y a revisar los documentos antes de tomar la decisión.',
                'status' => 'aprobado',
                'consent_at' => now()->subDays(66),
                'published_at' => now()->subDays(63),
            ],
        ];

        foreach ($testimonials as $data) {
            Testimonial::updateOrCreate(
                ['email' => $data['email']],
                $data
            );
        }
    }
}
