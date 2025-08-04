<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\UserAddress;
use Illuminate\Database\Seeder;

class UserAddressSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $users = User::where('role', 'customer')->get();

        foreach ($users as $user) {
            UserAddress::factory()->count(2)->create(['user_id' => $user->id]);
        }
    }
}