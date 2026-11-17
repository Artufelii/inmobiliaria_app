<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Property;
use App\Models\Visit;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PropertyController extends Controller
{
    /**
     * Lista las propiedades públicas. Se puede filtrar por venta o renta.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Property::query()->latest();

        if (in_array($request->query('operation'), ['venta', 'renta'], true)) {
            $query->where('operation', $request->query('operation'));
        }

        return response()->json($query->get());
    }

    /**
     * Muestra una propiedad y registra la visita.
     */
    public function show(Property $property): JsonResponse
    {
        Visit::create([
            'property_id' => $property->id,
            'path' => '/propiedades/'.$property->id,
        ]);

        return response()->json($property);
    }
}
