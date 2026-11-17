<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Lead;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class LeadController extends Controller
{
    /**
     * Lista los contactos del embudo de ventas.
     */
    public function index(): JsonResponse
    {
        return response()->json(Lead::query()->latest()->get());
    }

    /**
     * Cambia la etapa de un contacto dentro del embudo.
     */
    public function updateStatus(Request $request, Lead $lead): JsonResponse
    {
        $data = $request->validate([
            'status' => ['required', Rule::in(array_keys(config('inmobiliaria.lead_statuses')))],
        ], [
            'status.required' => 'Selecciona una etapa.',
            'status.in' => 'Selecciona una etapa válida.',
        ]);

        $lead->update($data);

        return response()->json($lead);
    }
}
