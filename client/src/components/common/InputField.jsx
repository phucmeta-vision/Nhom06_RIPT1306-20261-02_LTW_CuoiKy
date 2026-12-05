import React from 'react';

const InputField = ({
  id,
  name,
  label,
  type = 'text',
  value,
  onChange,
  placeholder = '',
  error = '',
  helperText = '',
  required = false,
  disabled = false,
  inputRef = null,
  multiline = false,
  rows = 3,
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

      {multiline ? (
        <textarea
          id={fieldId}
          name={name}
          ref={inputRef}
          className="form-control form-textarea"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          rows={rows}
          aria-invalid={Boolean(error)}
          {...rest}
        />
      ) : (
        <input
          id={fieldId}
          name={name}
          ref={inputRef}
          type={type}
          className="form-control"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          {...rest}
        />
      )}

      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : helperText ? (
        <p className="form-helper">{helperText}</p>
      ) : null}
    </div>
  );
};

export default InputField;
