<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Visit;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class VisitController extends Controller
{
    /**
     * Registra una visita a la página principal.
     */
    public function store(Request $request): Response
    {
        $data = $request->validate([
            'path' => ['nullable', 'string', 'max:255'],
        ]);

        Visit::create([
            'path' => $data['path'] ?? '/',
        ]);

        return response()->noContent();
    }
}
