<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StorePropertyRequest;
use App\Http\Requests\UpdatePropertyRequest;
use App\Models\Property;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Storage;

class PropertyController extends Controller
{
    /**
     * Lista todas las propiedades para el dashboard.
     */
    public function index(): JsonResponse
    {
        return response()->json(Property::query()->latest()->get());
    }

    /**
     * Guarda una propiedad nueva, con imagen opcional.
     */
    public function store(StorePropertyRequest $request): JsonResponse
    {
        $data = $request->validated();

        if ($request->hasFile('image')) {
            $data['image_url'] = $request->file('image')->store('properties', 'public');
        }

        unset($data['image']);

        $property = Property::create($data);

        return response()->json($property, 201);
    }

    /**
     * Actualiza una propiedad, reemplazando o quitando su imagen si hace falta.
     */
    public function update(UpdatePropertyRequest $request, Property $property): JsonResponse
    {
        $data = $request->validated();

        if ($request->hasFile('image')) {
            $this->deleteStoredImage($property);
            $data['image_url'] = $request->file('image')->store('properties', 'public');
        } elseif ($request->boolean('remove_image')) {
            $this->deleteStoredImage($property);
            $data['image_url'] = null;
        }

        unset($data['image'], $data['remove_image']);

        $property->update($data);

        return response()->json($property->fresh());
    }

    /**
     * Elimina una propiedad y su imagen.
     */
    public function destroy(Property $property): Response
    {
        $this->deleteStoredImage($property);

        $property->delete();

        return response()->noContent();
    }

    /**
     * Borra del disco la imagen subida, sin tocar las imágenes de ejemplo.
     */
    private function deleteStoredImage(Property $property): void
    {
        $image = $property->getRawOriginal('image_url');

        if ($image && ! str_starts_with($image, 'http') && ! str_starts_with($image, '/')) {
            Storage::disk('public')->delete($image);
        }
    }
}
