<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('properties', function (Blueprint $table) {
            $table->id();
            $table->string('title', 120);
            $table->text('description');
            $table->enum('operation', ['venta', 'renta']);
            $table->string('property_type', 40);
            $table->decimal('price', 12, 2);
            $table->string('location', 150);
            $table->unsignedTinyInteger('bedrooms')->nullable();
            $table->unsignedTinyInteger('bathrooms')->nullable();
            $table->unsignedInteger('area')->nullable();
            $table->string('image_url')->nullable();
            $table->timestamps();

            $table->index('operation');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('properties');
    }
};
