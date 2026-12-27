<?php

namespace App\Http\Requests\Authentication;

use App\Http\Routes;
use App\Http\Props\Routes\AuthenticationRouteProps as AuthenticationProps;
use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;

class RegisterRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     *
     * @return bool
     */
    public function authorize()
    {
        return true;
    }

    /**
     * Get the validated data from the request.
     *
     * @return array
     */
    public function validated($key = null, $default = null)
    {
        $validData = parent::validated();
        $validData[User::NAME] = trim((string) ($validData[User::NAME] ?? ''));
        if ($validData[User::NAME] === '') {
            $validData[User::NAME] = strstr($validData[User::EMAIL], '@', true);
        }
        $validData[User::PASSWORD] = bcrypt($validData[User::PASSWORD]);

        return [new User($validData), $validData];
    }

    protected function prepareForValidation(): void
    {
        $this->merge(['email' => strtolower(trim((string) $this->input('email')))]);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array
     */
    public function rules()
    {
        return Routes::getRequestAttributes(AuthenticationProps::REGISTER);
    }

    /**
     * Get the error messages for the defined validation rules.
     *
     * @return array
     */
    public function messages()
    {
        return Routes::getRequestMessages(AuthenticationProps::REGISTER);
    }
}
