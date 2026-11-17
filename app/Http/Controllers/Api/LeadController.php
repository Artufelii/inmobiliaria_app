<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreLeadRequest;
use App\Models\Lead;
use Illuminate\Http\JsonResponse;

class LeadController extends Controller
{
    /**
     * Guarda un contacto enviado desde el formulario de la página principal.
     */
    public function store(StoreLeadRequest $request): JsonResponse
    {
        $lead = Lead::create($request->validated());

        return response()->json([
            'message' => '¡Gracias! Recibimos tu solicitud y te contactaremos pronto.',
            'lead' => $lead,
        ], 201);
    }
}
