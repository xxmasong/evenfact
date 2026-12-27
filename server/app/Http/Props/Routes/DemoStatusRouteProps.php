<?php

namespace App\Http\Props\Routes;

use App\Http\Controllers\Common\DemoStatusController;
use App\Http\Props\RouteProps;

class DemoStatusRouteProps extends RouteProps
{
    public const STATUS = [
        parent::GROUP => [parent::PREFIX => 'demo-status'], parent::NAME => 'demo.status', parent::MIDDLEWARE => ['throttle:demo-status'],
        parent::ROUTE => '/', parent::METHOD => parent::GET,
        parent::CONTROLLER => DemoStatusController::class, parent::ACTION => DemoStatusController::STATUS,
        parent::ATTRIBUTES => [parent::REQUEST => [], parent::RESPONSE => []],
        parent::MESSAGES => [parent::REQUEST => [], parent::RESPONSE => []],
    ];
}
