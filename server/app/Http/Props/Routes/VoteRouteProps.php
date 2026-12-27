<?php

namespace App\Http\Props\Routes;

use App\Http\Controllers\Account\VoteController;
use App\Http\Props\RouteProps;

class VoteRouteProps extends RouteProps
{
    private const BASE = [
        ...AccountRouteProps::ACCOUNT_PROPS,
        parent::CONTROLLER => VoteController::class,
    ];

    public const INDEX = [...self::BASE, parent::NAME => 'account.votes', parent::ROUTE => '/votes', parent::METHOD => parent::GET, parent::ACTION => VoteController::INDEX];
    public const STORE = [...self::BASE, parent::NAME => 'account.vote', parent::ROUTE => '/votes/{forecast}', parent::METHOD => parent::PUT, parent::ACTION => VoteController::STORE];
    public const DESTROY = [...self::BASE, parent::NAME => 'account.unvote', parent::ROUTE => '/votes/{forecast}', parent::METHOD => parent::DELETE, parent::ACTION => VoteController::DESTROY];
}
