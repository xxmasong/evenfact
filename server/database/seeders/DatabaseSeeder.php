<?php

namespace Database\Seeders;

use App\Services\Demo\DemoAccount;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     *
     * @return void
     */
    public function run()
    {
        $this->call([ModelsSeeder::class, BoardDemoSeeder::class]);
        app(DemoAccount::class)->reset();
    }
}
