<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('order_number')->unique();
            $table->string('custom_order_id', 4)->unique();
            $table->decimal('total_amount', 10, 2);
            $table->string('status')->default('pending');
            $table->string('payment_method')->nullable();
            $table->string('transfer_status')->default('pending');
            $table->unsignedInteger('item_count')->default(0);
            $table->decimal('shipping_cost', 10, 2)->default(0);
            $table->json('shipping_address')->comment('Stores shipping details like full_name, address, city, postal_code, phone_number');
            $table->json('items')->comment('Stores items with product_id, name, quantity, price');
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};