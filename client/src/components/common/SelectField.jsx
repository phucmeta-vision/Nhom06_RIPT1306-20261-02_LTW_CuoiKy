import React from 'react';

const SelectField = ({
  id,
  name,
  label,
  value,
  onChange,
  options = [],
  error = '',
  required = false,
  disabled = false,
  ...rest
}) => {
  const fieldId = id || name;

  return (
    <div className={`form-group ${error ? 'form-group--error' : ''}`}>
      {label ? (
        <label className="form-label" htmlFor={fieldId}>
          {label}
          {required ? <span className="form-required">*</span> : null}
        </label>
      ) : null}

      <select
        id={fieldId}
        name={name}
        className="form-control"
        value={value}
        onChange={onChange}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        {...rest}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
};

export default SelectField;
