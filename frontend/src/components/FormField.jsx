// A labelled input with room for an error message underneath, so every form in the app
// looks and behaves the same. Use as="textarea" or as="select" (with options) when needed.
export default function FormField({
  label,
  name,
  type = 'text',
  value,
  onChange,
  error,
  as = 'input',
  options = [],
  ...rest
}) {
  const id = `field-${name}`;
  const shared = {
    id,
    name,
    value,
    onChange,
    'aria-invalid': error ? 'true' : 'false',
    'aria-describedby': error ? `${id}-error` : undefined,
    ...rest,
  };

  let control;
  if (as === 'textarea') {
    control = <textarea {...shared} />;
  } else if (as === 'select') {
    control = (
      <select {...shared}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    );
  } else {
    control = <input type={type} {...shared} />;
  }

  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      {control}
      {error && (
        <p id={`${id}-error`} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}
