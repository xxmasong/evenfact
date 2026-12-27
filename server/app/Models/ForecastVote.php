<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ForecastVote extends Model
{
    protected $fillable = ['user_id', 'forecast_id', 'choice'];

    protected $casts = ['choice' => 'boolean'];

    public function forecast()
    {
        return $this->belongsTo(Forecast::class);
    }
}
