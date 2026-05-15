<?php

// database/migrations/2026_05_15_000001_create_users_table.php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->string('password');
            $table->enum('role', ['admin', 'seller', 'buyer'])->default('buyer');
            $table->string('phone', 20)->nullable();
            $table->string('avatar')->nullable()->default('default-avatar.png');
            $table->text('bio')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }
};

// database/migrations/2026_05_15_000002_create_categories_table.php
return new class extends Migration {
    public function up(): void {
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->string('slug', 100)->unique();
            $table->string('icon');
            $table->string('color', 7);
            $table->text('description')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }
};

// database/migrations/2026_05_15_000003_create_services_table.php
return new class extends Migration {
    public function up(): void {
        Schema::create('services', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('category_id')->constrained()->onDelete('cascade');
            $table->string('title');
            $table->string('slug')->unique();
            $table->text('description');
            $table->decimal('price', 12, 2);
            $table->integer('revision')->default(1);
            $table->integer('delivery_time');
            $table->string('thumbnail');
            $table->json('gallery')->nullable();
            $table->string('tags')->nullable();
            $table->enum('status', ['active', 'inactive', 'banned'])->default('active');
            $table->integer('total_orders')->default(0);
            $table->decimal('rating_avg', 3, 2)->default(0.00);
            $table->timestamps();
        });
    }
};
