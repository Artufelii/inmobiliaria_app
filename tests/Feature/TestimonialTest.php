<?php

namespace Tests\Feature;

use App\Models\Permission;
use App\Models\Role;
use App\Models\Testimonial;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class TestimonialTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Crea un testimonio de prueba con valores por defecto.
     */
    private function testimonial(array $overrides = []): Testimonial
    {
        return Testimonial::create(array_merge([
            'name' => 'Cliente de prueba',
            'email' => 'cliente@example.com',
            'phone' => '33 1234 5678',
            'service' => 'compra',
            'rating' => 5,
            'comment' => 'Una experiencia excelente de principio a fin.',
            'status' => 'aprobado',
            'consent_at' => now(),
            'published_at' => now(),
        ], $overrides));
    }

    /**
     * Crea un usuario con un permiso concreto.
     */
    private function userWithPermission(string $slug): User
    {
        $permission = Permission::create([
            'name' => $slug,
            'slug' => $slug,
        ]);

        $role = Role::create([
            'name' => 'Rol de prueba',
            'slug' => 'rol-prueba',
        ]);

        $role->permissions()->attach($permission);

        $user = User::factory()->create();
        $user->roles()->attach($role);

        return $user;
    }

    public function test_public_index_only_returns_approved_testimonials(): void
    {
        $this->testimonial(['name' => 'Cliente aprobado']);
        $this->testimonial([
            'name' => 'Cliente pendiente',
            'email' => 'pendiente@example.com',
            'status' => 'pendiente',
            'published_at' => null,
        ]);

        $response = $this->getJson('/api/testimonials');

        $response->assertOk()
            ->assertJsonFragment(['name' => 'Cliente aprobado'])
            ->assertJsonMissing(['name' => 'Cliente pendiente'])
            ->assertJsonMissingPath('0.email')
            ->assertJsonMissingPath('0.phone');
    }

    public function test_public_store_creates_a_pending_testimonial(): void
    {
        $response = $this->postJson('/api/testimonials', [
            'name' => 'Ana Martínez',
            'email' => 'ana@example.com',
            'phone' => '33 0000 0000',
            'service' => 'venta',
            'rating' => 5,
            'comment' => 'Me ayudaron a vender mi casa con mucha claridad.',
            'accepted' => true,
        ]);

        $response->assertCreated();

        $this->assertDatabaseHas('testimonials', [
            'email' => 'ana@example.com',
            'status' => 'pendiente',
            'service' => 'venta',
        ]);

        $testimonial = Testimonial::where('email', 'ana@example.com')->firstOrFail();

        $this->assertNotNull($testimonial->consent_at);
        $this->assertNull($testimonial->published_at);
    }

    public function test_honeypot_submissions_are_not_stored(): void
    {
        $response = $this->postJson('/api/testimonials', [
            'name' => 'Bot',
            'email' => 'bot@example.com',
            'service' => 'compra',
            'rating' => 5,
            'comment' => 'Este comentario lo escribió un bot automático.',
            'accepted' => true,
            'website' => 'https://spam.example.com',
        ]);

        $response->assertCreated();
        $this->assertDatabaseMissing('testimonials', ['email' => 'bot@example.com']);
    }

    public function test_public_store_validates_required_fields(): void
    {
        $response = $this->postJson('/api/testimonials', [
            'rating' => 9,
            'comment' => 'Corto',
        ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors([
                'name',
                'email',
                'service',
                'rating',
                'comment',
                'accepted',
            ]);
    }

    public function test_moderation_requires_permission(): void
    {
        $testimonial = $this->testimonial([
            'status' => 'pendiente',
            'published_at' => null,
        ]);

        Sanctum::actingAs(User::factory()->create());

        $this->patchJson("/api/admin/testimonials/{$testimonial->id}", [
            'status' => 'aprobado',
        ])->assertForbidden();
    }

    public function test_moderator_can_approve_and_reject_testimonials(): void
    {
        $testimonial = $this->testimonial([
            'status' => 'pendiente',
            'published_at' => null,
        ]);

        Sanctum::actingAs($this->userWithPermission('testimonials.update'));

        $this->patchJson("/api/admin/testimonials/{$testimonial->id}", [
            'status' => 'aprobado',
        ])->assertOk()->assertJsonPath('status', 'aprobado');

        $this->assertNotNull($testimonial->fresh()->published_at);

        $this->patchJson("/api/admin/testimonials/{$testimonial->id}", [
            'status' => 'rechazado',
        ])->assertOk()->assertJsonPath('status', 'rechazado');

        $this->assertNull($testimonial->fresh()->published_at);
    }

    public function test_moderator_can_delete_a_testimonial(): void
    {
        $testimonial = $this->testimonial();

        Sanctum::actingAs($this->userWithPermission('testimonials.delete'));

        $this->deleteJson("/api/admin/testimonials/{$testimonial->id}")
            ->assertNoContent();

        $this->assertDatabaseMissing('testimonials', ['id' => $testimonial->id]);
    }
}
