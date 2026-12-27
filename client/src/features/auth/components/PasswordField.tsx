import { useState } from 'react';
import { TextField } from './TextField';

interface PasswordFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  error?: string;
  action?: React.ReactNode;
}

export const PasswordField: React.FC<PasswordFieldProps> = ({ label = 'Password', ...props }) => {
  const [visible, setVisible] = useState(false);
  return (
    <div className="auth-password">
      <TextField label={label} type={visible ? 'text' : 'password'} {...props} />
      <button type="button" aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible((value) => !value)}>
        {visible ? 'Hide' : 'Show'}
      </button>
    </div>
  );
};
