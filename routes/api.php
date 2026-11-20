<?php

use App\Http\Controllers\Api\Admin\LeadController as AdminLeadController;
use App\Http\Controllers\Api\Admin\PropertyController as AdminPropertyController;
use App\Http\Controllers\Api\Admin\RoleController as AdminRoleController;
use App\Http\Controllers\Api\Admin\StatsController as AdminStatsController;
use App\Http\Controllers\Api\Admin\TestimonialController as AdminTestimonialController;
use App\Http\Controllers\Api\Admin\UserController as AdminUserController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\LeadController;
use App\Http\Controllers\Api\PropertyController;
use App\Http\Controllers\Api\TestimonialController;
use App\Http\Controllers\Api\VisitController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Rutas públicas
|--------------------------------------------------------------------------
*/

Route::get('/properties', [PropertyController::class, 'index']);
Route::get('/properties/{property}', [PropertyController::class, 'show']);

Route::post('/leads', [LeadController::class, 'store'])->middleware('throttle:20,1');
Route::get('/testimonials', [TestimonialController::class, 'index']);
Route::post('/testimonials', [TestimonialController::class, 'store'])->middleware('throttle:5,1');
Route::post('/visits', [VisitController::class, 'store'])->middleware('throttle:60,1');
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:6,1');

/*
|--------------------------------------------------------------------------
| Rutas privadas del dashboard
|--------------------------------------------------------------------------
*/

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::prefix('admin')->group(function () {
       Route::get('/properties', [AdminPropertyController::class, 'index'])
        ->middleware('permission:properties.view');

    Route::post('/properties', [AdminPropertyController::class, 'store'])
        ->middleware('permission:properties.create');

    Route::put('/properties/{property}', [AdminPropertyController::class, 'update'])
        ->middleware('permission:properties.update');

    Route::delete('/properties/{property}', [AdminPropertyController::class, 'destroy'])
        ->middleware('permission:properties.delete');

    Route::get('/leads', [AdminLeadController::class, 'index'])
        ->middleware('permission:leads.view');

    Route::patch('/leads/{lead}/status', [AdminLeadController::class, 'updateStatus'])
        ->middleware('permission:leads.update');

    Route::get('/stats', [AdminStatsController::class, 'index'])
        ->middleware('permission:stats.view');

    Route::get('/testimonials', [AdminTestimonialController::class, 'index'])
        ->middleware('permission:testimonials.view');

    Route::patch('/testimonials/{testimonial}', [AdminTestimonialController::class, 'update'])
        ->middleware('permission:testimonials.update');

    Route::delete('/testimonials/{testimonial}', [AdminTestimonialController::class, 'destroy'])
        ->middleware('permission:testimonials.delete');

    Route::get('/users', [AdminUserController::class, 'index'])
        ->middleware('permission:users.view');

    Route::post('/users', [AdminUserController::class, 'store'])
        ->middleware('permission:users.create');

    Route::put('/users/{user}', [AdminUserController::class, 'update'])
        ->middleware('permission:users.update');

    Route::delete('/users/{user}', [AdminUserController::class, 'destroy'])
        ->middleware('permission:users.delete');

    // El catálogo de roles también lo necesitan las pantallas de usuarios.
    Route::get('/roles', [AdminRoleController::class, 'index'])
        ->middleware('permission:roles.view,users.view,users.create,users.update');

    Route::post('/roles', [AdminRoleController::class, 'store'])
        ->middleware('permission:roles.manage');

    Route::put('/roles/{role}', [AdminRoleController::class, 'update'])
        ->middleware('permission:roles.manage');

    Route::delete('/roles/{role}', [AdminRoleController::class, 'destroy'])
        ->middleware('permission:roles.manage');
    });
});
