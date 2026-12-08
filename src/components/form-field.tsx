interface Props extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  name: string;
  hint?: string;
}

export const inputClassName =
  'w-full rounded border border-line bg-white px-3 py-2 placeholder:text-muted/70 focus-visible:border-library';

export function FormField({ label, name, hint, id, className = '', ...inputProps }: Props) {
  const inputId = id ?? name;
  const hintId = hint ? `${inputId}-hint` : undefined;
  return (
    <div>
      <label htmlFor={inputId} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      <input
        id={inputId}
        name={name}
        aria-describedby={hintId}
        className={`${inputClassName} ${className}`}
        {...inputProps}
      />
      {hint && (
        <p id={hintId} className="mt-1 text-sm text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
