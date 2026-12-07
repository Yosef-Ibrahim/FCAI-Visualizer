// @ts-check

import * as React from 'react';
import { cn } from 'cn';
import { Input } from './input';

/**
 * Labelled text input used by every feature form.
 *
 * Wraps `Input` with a `<label>`, an optional hint and an optional error so the
 * markup never repeats the same three-class stack. `aria-describedby` and
 * `aria-invalid` are wired for free.
 *
 * @param {{
 *   id?: string,
 *   label: React.ReactNode,
 *   hint?: React.ReactNode,
 *   error?: React.ReactNode,
 *   className?: string,
 *   labelClassName?: string,
 *   wrapperClassName?: string,
 * } & Omit<React.ComponentProps<typeof Input>, 'id'>} props
 */
function Field({
  id,
  label,
  hint,
  error,
  className,
  labelClassName,
  wrapperClassName,
  ...props
}: React.ComponentProps<typeof Input> & { wrap?: boolean; label?: React.ReactNode; description?: React.ReactNode; error?: React.ReactNode; id?: string; inputClassName?: string; hint?: React.ReactNode; labelClassName?: string; wrapperClassName?: string }) {
  const autoId = React.useId();
  const inputId = id ?? autoId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', wrapperClassName)}>
      <label
        htmlFor={inputId}
        className={cn(
          'text-[11px] font-semibold tracking-[0.08em] uppercase text-text-subtle',
          labelClassName,
        )}
      >
        {label}
      </label>
      <Input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(error && 'border-destructive', className)}
        {...props}
      />
      {hint && (
        <p id={hintId} className="m-0 text-[11px] leading-[1.5] text-text-subtle">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="m-0 text-[11px] leading-[1.5] text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

export { Field };
