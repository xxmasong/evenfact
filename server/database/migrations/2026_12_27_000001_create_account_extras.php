<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->boolean('is_demo')->default(false)->after('password');
        });

        Schema::create('forecast_votes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->unsignedBigInteger('forecast_id')->index();
            $table->boolean('choice');
            $table->timestamps();
            $table->unique(['user_id', 'forecast_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('forecast_votes');
        Schema::table('users', fn (Blueprint $table) => $table->dropColumn('is_demo'));
    }
};
