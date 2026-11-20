<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Servicios de la inmobiliaria
    |--------------------------------------------------------------------------
    |
    | Esta lista se usa para validar el asunto del formulario de contacto.
    | Los textos también se muestran en la página principal.
    |
    */

    'services' => [
        'Venta de inmuebles',
        'Administración de inmuebles',
        'Asesoría para la compra de inmuebles',
    ],

    /*
    |--------------------------------------------------------------------------
    | Etapas del embudo de ventas
    |--------------------------------------------------------------------------
    */

    'lead_statuses' => [
        'nuevo' => 'Nuevo',
        'contactado' => 'Contactado',
        'negociacion' => 'En negociación',
        'cerrado' => 'Cerrado',
    ],

    /*
    |--------------------------------------------------------------------------
    | Tipos de inmuebles
    |--------------------------------------------------------------------------
    */

    'property_types' => [
        'Casa',
        'Departamento',
        'Penthouse',
        'Loft',
    ],

    /*
    |--------------------------------------------------------------------------
    | Tipos de testimonio
    |--------------------------------------------------------------------------
    |
    | Se usan para validar y etiquetar la experiencia del cliente.
    |
    */

    'testimonial_services' => [
        'compra' => 'Compré mi propiedad',
        'renta' => 'Renté una propiedad',
        'venta' => 'Vendí mi propiedad',
        'administracion' => 'Administraron mi propiedad',
    ],

    /*
    |--------------------------------------------------------------------------
    | Estados de los testimonios
    |--------------------------------------------------------------------------
    */

    'testimonial_statuses' => [
        'pendiente' => 'Pendiente',
        'aprobado' => 'Aprobado',
        'rechazado' => 'Rechazado',
    ],

];
