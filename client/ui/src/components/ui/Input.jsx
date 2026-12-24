import React from 'react';

export function Input({
  id,
  label,
  icon: Icon,
  trailing = null,
  error = '',
  hint = '',
  mono = false,
  required = false,
  className = '',
  wrapperClassName = '',
  ...rest
}) {
  return (
    <div className={wrapperClassName}>
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 block text-xs font-semibold text-[#334155]"
        >
          {label}
          {required && <span className="ml-0.5 text-[#E11D48]">*</span>}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
            aria-hidden="true"
          />
        )}
        <input
          id={id}
          required={required}
          aria-invalid={Boolean(error) || undefined}
          className={`qnex-input ${Icon ? 'pl-10' : ''} ${trailing ? 'pr-10' : ''} ${
            mono ? 'font-mono tracking-wide' : ''
          } ${
            error
              ? '!border-[#E11D48] focus:!border-[#E11D48] focus:!shadow-[0_0_0_4px_rgba(225,29,72,0.14)]'
              : ''
          } ${className}`.trim()}
          {...rest}
        />
        {trailing && (
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2">{trailing}</div>
        )}
      </div>
      {error ? (
        <p className="mt-1.5 text-xs font-medium text-[#E11D48]" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-[#64748B]">{hint}</p>
      ) : null}
    </div>
  );
}

export function Textarea({
  id,
  label,
  error = '',
  hint = '',
  required = false,
  rows = 4,
  className = '',
  wrapperClassName = '',
  ...rest
}) {
  return (
    <div className={wrapperClassName}>
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 block text-xs font-semibold text-[#334155]"
        >
          {label}
          {required && <span className="ml-0.5 text-[#E11D48]">*</span>}
        </label>
      )}
      <textarea
        id={id}
        rows={rows}
        required={required}
        aria-invalid={Boolean(error) || undefined}
        className={`qnex-input leading-relaxed ${
          error
            ? '!border-[#E11D48] focus:!border-[#E11D48] focus:!shadow-[0_0_0_4px_rgba(225,29,72,0.14)]'
            : ''
        } ${className}`.trim()}
        {...rest}
      />
      {error ? (
        <p className="mt-1.5 text-xs font-medium text-[#E11D48]" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-[#64748B]">{hint}</p>
      ) : null}
    </div>
  );
}
