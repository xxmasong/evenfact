<?php

namespace App\Http\Props\Routes;

use App\Http\Controllers\Account\PresenceController;
use App\Http\Props\RouteProps;

class PresenceRouteProps extends RouteProps
{
    public const BEAT = [
        ...AccountRouteProps::ACCOUNT_PROPS,
        parent::CONTROLLER => PresenceController::class,
        parent::NAME => 'account.presence',
        parent::MIDDLEWARE => [parent::MIDDLEWARE_AUTH, 'throttle:presence'],
        parent::ROUTE => '/presence',
        parent::METHOD => parent::POST,
        parent::ACTION => PresenceController::BEAT,
    ];
}
