interface TextFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  action?: React.ReactNode;
}

export const TextField: React.FC<TextFieldProps> = ({ label, error, action, id, ...props }) => {
  const fieldId = id ?? label.toLowerCase().replace(/\s+/g, '-');
  const errorId = error ? `${fieldId}-error` : undefined;
  return (
    <label className="auth-field" htmlFor={fieldId}>
      <span>{label}{action}</span>
      <input id={fieldId} aria-invalid={Boolean(error)} aria-describedby={errorId} {...props} />
      {error ? <small id={errorId} role="alert">{error}</small> : null}
    </label>
  );
};
