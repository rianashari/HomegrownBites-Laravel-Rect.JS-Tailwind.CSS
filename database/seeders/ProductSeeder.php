<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Product;


class ProductSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {


        // Create products
        $products = [
            [
                'name' => 'Jambu Air',
                'description' => 'Jambu air segar, kaya akan air dan vitamin.',
                'price' => 20000,
                'stock' => 100,
                'image_path' => 'products/jambu_air.jpg',
                'availability_status' => 'available'
            ],
            [
                'name' => 'Anggur',
                'description' => 'Anggur manis dan segar, cocok untuk camilan sehat.',
                'price' => 35000,
                'stock' => 80,
                'image_path' => 'products/anggur.jpg',
                'availability_status' => 'available'
            ],
            [
                'name' => 'Alpukat',
                'description' => 'Alpukat matang, lembut, dan bergizi tinggi.',
                'price' => 25000,
                'stock' => 60,
                'image_path' => 'products/alpukat.jpg',
                'availability_status' => 'available'
            ]
        ];

        foreach ($products as $productData) {
            Product::updateOrCreate(['name' => $productData['name']], $productData);
        }
    }
}