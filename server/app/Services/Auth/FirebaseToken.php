<?php

namespace App\Services\Auth;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

/** Verifies a Firebase ID token against the public signing certificates. */
class FirebaseToken
{
    public const CERTS_URL = 'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
    private const CACHE_KEY = 'firebase_certs';
    private const SKEW = 60;

    /** Returns the claims of a valid token for this project, otherwise null. */
    public function verify(string $token, string $projectId): ?array
    {
        $parts = explode('.', $token);
        if (count($parts) !== 3 || $projectId === '') {
            return null;
        }
        $header = $this->decode($parts[0]);
        $claims = $this->decode($parts[1]);
        if (!$header || !$claims || ($header['alg'] ?? '') !== 'RS256' || !is_string($header['kid'] ?? null)) {
            return null;
        }

        $cert = $this->certificate($header['kid']);
        $signature = base64_decode(strtr($parts[2], '-_', '+/'), true);
        if (!$cert || $signature === false || openssl_verify($parts[0] . '.' . $parts[1], $signature, $cert, OPENSSL_ALGO_SHA256) !== 1) {
            return null;
        }

        $now = time();
        $valid = ($claims['aud'] ?? null) === $projectId
            && ($claims['iss'] ?? null) === 'https://securetoken.google.com/' . $projectId
            && is_int($claims['exp'] ?? null) && $claims['exp'] > $now - self::SKEW
            && is_int($claims['iat'] ?? null) && $claims['iat'] <= $now + self::SKEW
            && is_string($claims['sub'] ?? null) && $claims['sub'] !== '' && strlen($claims['sub']) <= 128;

        return $valid ? $claims : null;
    }

    private function certificate(string $kid): ?string
    {
        $certs = Cache::get(self::CACHE_KEY);
        if (!is_array($certs)) {
            $response = Http::timeout(8)->get(self::CERTS_URL);
            if (!$response->successful() || !is_array($response->json())) {
                return null;
            }
            $certs = $response->json();
            preg_match('/max-age=(\d+)/', (string) $response->header('Cache-Control'), $age);
            Cache::put(self::CACHE_KEY, $certs, (int) ($age[1] ?? 3600));
        }

        return is_string($certs[$kid] ?? null) ? $certs[$kid] : null;
    }

    private function decode(string $part): ?array
    {
        $value = json_decode((string) base64_decode(strtr($part, '-_', '+/')), true);

        return is_array($value) ? $value : null;
    }
}
