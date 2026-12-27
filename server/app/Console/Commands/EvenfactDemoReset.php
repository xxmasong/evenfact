<?php

namespace App\Console\Commands;

use App\Services\Demo\DemoAccount;
use App\Services\Demo\DemoMaintenance;
use Illuminate\Console\Command;

class EvenfactDemoReset extends Command
{
    protected $signature = 'evenfact:demo-reset {--window}';
    protected $description = 'Restore the shared Evenfact demo account';

    public function handle(DemoAccount $demo): int
    {
        $until = now()->addMinutes(5);
        if ($this->option('window')) DemoMaintenance::start($until);
        try {
            $demo->reset();
            $this->info('Demo account reset.');
            return self::SUCCESS;
        } finally {
            if ($this->option('window')) DemoMaintenance::finish($until);
        }
    }
}
