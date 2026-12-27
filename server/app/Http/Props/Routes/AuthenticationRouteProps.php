<?php

namespace App\Http\Props\Routes;

use App\Http\Controllers\Authentication\AuthenticationController;
use App\Http\Messages;
use App\Http\Props\TokenProps;
use App\Http\Props\RouteProps;
use App\Models\User;

class AuthenticationRouteProps extends RouteProps
{
    public const AUTH_GROUP = [parent::PREFIX => parent::AUTH];
    public const AUTH_PROPS =  [
        parent::GROUP => self::AUTH_GROUP,
        parent::NAME => parent::AUTH . parent::SP,
        parent::MIDDLEWARE => [parent::MIDDLEWARE_GUEST],
        parent::ROUTE => '/',
        parent::CONTROLLER => AuthenticationController::class,
        parent::ATTRIBUTES => [
            parent::REQUEST => [],
            parent::RESPONSE => [],
        ],
        parent::MESSAGES => [
            parent::REQUEST => [],
            parent::RESPONSE => [],
        ],
    ];

    public const REGISTER =  [
        ...self::AUTH_PROPS,
        parent::NAME => self::AUTH_PROPS[parent::NAME] . AuthenticationController::REGISTER,
        parent::ROUTE => self::AUTH_PROPS[parent::ROUTE] . AuthenticationController::REGISTER,
        parent::METHOD => parent::POST,
        parent::ACTION => AuthenticationController::REGISTER,
        parent::MIDDLEWARE => ['guest', 'throttle:signup'],
        parent::ATTRIBUTES => [
            parent::REQUEST => [
                User::NAME => ['required', 'string', 'max:60'],
                User::EMAIL => ['string', 'required', 'email:rfc', 'max:190', 'unique:users,email'],
                User::PASSWORD => ['string', 'required', 'min:10', 'max:72', 'confirmed', 'regex:/^(?=.*[A-Za-z])(?=.*\d).+$/', 'not_contains_email:email'],
                User::PASSWORD_CONFIRMATION => ['string', 'required'],
            ],
            parent::RESPONSE => [
                Messages::REASON => ['string', 'required', 'message'],
                TokenProps::ACCESS => ['string'],
                User::EMAIL => ['string', 'message'],
            ],
        ],
        parent::MESSAGES => [
            ...self::AUTH_PROPS[parent::MESSAGES],
            parent::REQUEST => [
                User::PASSWORD . '.regex' => 'Password must contain a letter and a number.',
                User::PASSWORD . '.not_contains_email' => 'Password must not contain your email address.',
            ],
        ],
    ];

    public const CONFIG = [
        ...self::AUTH_PROPS,
        parent::NAME => self::AUTH_PROPS[parent::NAME] . AuthenticationController::CONFIG,
        parent::ROUTE => self::AUTH_PROPS[parent::ROUTE] . AuthenticationController::CONFIG,
        parent::METHOD => parent::GET,
        parent::ACTION => AuthenticationController::CONFIG,
        parent::MIDDLEWARE => [],
    ];

    public const FIREBASE = [
        ...self::AUTH_PROPS,
        parent::NAME => self::AUTH_PROPS[parent::NAME] . AuthenticationController::FIREBASE,
        parent::ROUTE => self::AUTH_PROPS[parent::ROUTE] . AuthenticationController::FIREBASE,
        parent::METHOD => parent::POST,
        parent::ACTION => AuthenticationController::FIREBASE,
        parent::MIDDLEWARE => ['guest', 'throttle:signin'],
    ];

    public const FORGOT = [
        ...self::AUTH_PROPS,
        parent::NAME => self::AUTH_PROPS[parent::NAME] . AuthenticationController::FORGOT,
        parent::ROUTE => self::AUTH_PROPS[parent::ROUTE] . AuthenticationController::FORGOT,
        parent::METHOD => parent::POST,
        parent::ACTION => AuthenticationController::FORGOT,
        parent::MIDDLEWARE => ['guest', 'throttle:password-reset'],
    ];

    public const RESET = [
        ...self::AUTH_PROPS,
        parent::NAME => self::AUTH_PROPS[parent::NAME] . AuthenticationController::RESET,
        parent::ROUTE => self::AUTH_PROPS[parent::ROUTE] . AuthenticationController::RESET,
        parent::METHOD => parent::POST,
        parent::ACTION => AuthenticationController::RESET,
        parent::MIDDLEWARE => ['guest', 'throttle:password-reset'],
    ];

    public const LOGIN = [
        ...self::AUTH_PROPS,
        parent::NAME => self::AUTH_PROPS[parent::NAME] . AuthenticationController::LOGIN,
        parent::ROUTE => self::AUTH_PROPS[parent::ROUTE] . AuthenticationController::LOGIN,
        parent::METHOD => parent::POST,
        parent::ACTION => AuthenticationController::LOGIN,
        parent::MIDDLEWARE => ['guest', 'throttle:signin'],
        parent::ATTRIBUTES => [
            parent::REQUEST => [
                User::EMAIL => ['string', 'required', 'email:rfc', 'max:190'],
                User::PASSWORD => ['string', 'required'],
            ],
            parent::RESPONSE => [
                Messages::REASON => ['string', 'success', 'message'],
                TokenProps::ACCESS => ['string'],
                User::EMAIL => ['string', 'success', 'error', 'invalid', 'message'],
                User::PASSWORD => ['string', 'invalid', 'message'],
            ],
        ],
    ];

    public const LOGOUT = [
        ...self::AUTH_PROPS,
        parent::NAME => self::AUTH_PROPS[parent::NAME] . AuthenticationController::LOGOUT,
        parent::ROUTE => self::AUTH_PROPS[parent::ROUTE] . AuthenticationController::LOGOUT,
        parent::MIDDLEWARE => [parent::MIDDLEWARE_AUTH],
        parent::METHOD => parent::POST,
        parent::ACTION => AuthenticationController::LOGOUT,
        parent::ATTRIBUTES => [
            ...self::AUTH_PROPS[parent::ATTRIBUTES],
            parent::RESPONSE => [
                Messages::REASON => ['string', 'required', 'message'],
            ],
        ],
    ];

    public const DEMO = [
        ...self::AUTH_PROPS,
        parent::NAME => self::AUTH_PROPS[parent::NAME] . AuthenticationController::DEMO,
        parent::ROUTE => self::AUTH_PROPS[parent::ROUTE] . AuthenticationController::DEMO,
        parent::METHOD => parent::POST,
        parent::ACTION => AuthenticationController::DEMO,
        parent::MIDDLEWARE => ['guest', 'throttle:demo'],
    ];
}
