<?php

namespace Database\Seeders;

use App\Models\Property;
use Illuminate\Database\Seeder;

class PropertySeeder extends Seeder
{
    public function run(): void
    {
        $properties = [
            [
                'title' => 'Casa moderna con jardín',
                'description' => 'Una casa amplia y llena de luz, con espacios abiertos, jardín privado y acabados de primera calidad. Ideal para familias que buscan tranquilidad sin alejarse de la ciudad.',
                'operation' => 'venta',
                'property_type' => 'Casa',
                'price' => 4850000,
                'location' => 'Zapopan, Jalisco',
                'bedrooms' => 4,
                'bathrooms' => 3,
                'area' => 320,
                'image_url' => '/images/properties/casa-1.svg',
            ],
            [
                'title' => 'Departamento con vista al parque',
                'description' => 'Departamento luminoso con ventanales de piso a techo y una vista privilegiada al parque. Cuenta con cocina integral, estacionamiento y áreas comunes.',
                'operation' => 'venta',
                'property_type' => 'Departamento',
                'price' => 2950000,
                'location' => 'Ciudad de México, CDMX',
                'bedrooms' => 2,
                'bathrooms' => 2,
                'area' => 110,
                'image_url' => '/images/properties/departamento-1.svg',
            ],
            [
                'title' => 'Casa familiar en privada',
                'description' => 'Casa en privada con seguridad, jardín y cochera para dos autos. Sus espacios están pensados para disfrutar en familia y recibir visitas.',
                'operation' => 'renta',
                'property_type' => 'Casa',
                'price' => 28000,
                'location' => 'Monterrey, Nuevo León',
                'bedrooms' => 3,
                'bathrooms' => 3,
                'area' => 240,
                'image_url' => '/images/properties/casa-2.svg',
            ],
            [
                'title' => 'Loft luminoso en el centro',
                'description' => 'Loft de concepto abierto en una zona llena de cafés, galerías y transporte. Perfecto para quien busca vivir cerca de todo sin renunciar a la tranquilidad.',
                'operation' => 'renta',
                'property_type' => 'Loft',
                'price' => 18500,
                'location' => 'Guadalajara, Jalisco',
                'bedrooms' => 1,
                'bathrooms' => 1,
                'area' => 65,
                'image_url' => '/images/properties/loft-1.svg',
            ],
            [
                'title' => 'Residencia con alberca',
                'description' => 'Residencia de lujo con alberca, terraza y amplios jardines. Una propiedad pensada para descansar y convivir en un entorno privado.',
                'operation' => 'venta',
                'property_type' => 'Casa',
                'price' => 8200000,
                'location' => 'Mérida, Yucatán',
                'bedrooms' => 5,
                'bathrooms' => 4,
                'area' => 480,
                'image_url' => '/images/properties/casa-3.svg',
            ],
            [
                'title' => 'Penthouse con terraza',
                'description' => 'Penthouse con terraza privada, acabados contemporáneos y una vista abierta de la ciudad. Incluye dos cajones de estacionamiento y amenidades.',
                'operation' => 'renta',
                'property_type' => 'Penthouse',
                'price' => 42000,
                'location' => 'Puebla, Puebla',
                'bedrooms' => 3,
                'bathrooms' => 2,
                'area' => 210,
                'image_url' => '/images/properties/penthouse-1.svg',
            ],
        ];

        foreach ($properties as $property) {
            Property::updateOrCreate(
                ['title' => $property['title']],
                $property
            );
        }
    }
}
