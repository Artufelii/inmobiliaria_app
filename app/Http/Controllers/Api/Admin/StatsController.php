<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Lead;
use App\Models\Property;
use App\Models\Visit;
use Illuminate\Http\JsonResponse;

class StatsController extends Controller
{
    /**
     * Devuelve las estadísticas del dashboard.
     */
    public function index(): JsonResponse
    {
        $visitsByDay = Visit::query()
            ->where('created_at', '>=', now()->subDays(6)->startOfDay())
            ->selectRaw('DATE(created_at) as day, COUNT(*) as total')
            ->groupBy('day')
            ->pluck('total', 'day');

        $lastSevenDays = collect(range(6, 0))->map(function (int $daysAgo) use ($visitsByDay) {
            $date = now()->subDays($daysAgo)->toDateString();

            return [
                'date' => $date,
                'total' => (int) ($visitsByDay[$date] ?? 0),
            ];
        })->values();

        $topProperties = Property::query()
            ->withCount('visits')
            ->whereHas('visits')
            ->orderByDesc('visits_count')
            ->limit(5)
            ->get()
            ->map(fn (Property $property) => [
                'id' => $property->id,
                'title' => $property->title,
                'operation' => $property->operation,
                'image_url' => $property->image_url,
                'visits_count' => (int) $property->visits_count,
            ]);

        return response()->json([
            'total_properties' => Property::count(),
            'total_leads' => Lead::count(),
            'new_leads' => Lead::where('status', 'nuevo')->count(),
            'total_visits' => Visit::count(),
            'visits_last_7_days' => $lastSevenDays,
            'top_properties' => $topProperties,
        ]);
    }
}
