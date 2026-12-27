import { PASSWORD_RULES } from '../constants';

export const PasswordStrength = ({ password, email }: { password: string; email: string }) => {
  const checks = [
    password.length >= 10,
    /[a-z]/i.test(password) && /\d/.test(password),
    Boolean(password) && (!email || !password.toLowerCase().includes(email.toLowerCase())),
    Boolean(password) && password.length <= 72,
  ];
  return (
    <ul className="auth-strength" aria-label="Password requirements">
      {PASSWORD_RULES.map((rule, index) => (
        <li className={checks[index] ? 'is-valid' : ''} key={rule}>
          <span aria-hidden="true">{checks[index] ? '✓' : '○'}</span> {rule}
        </li>
      ))}
    </ul>
  );
};
