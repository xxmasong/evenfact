export interface FieldErrors {
  name?: string;
  email?: string;
  password?: string;
  password_confirmation?: string;
}

export type AuthConfig =
  | { configured: false }
  | { configured: true; apiKey: string; authDomain: string; projectId: string; appId: string };
