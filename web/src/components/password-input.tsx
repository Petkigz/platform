'use client';

import { useState, type InputHTMLAttributes } from 'react';

type PasswordInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'aria-label'> & {
  id: string;
  ariaLabel: string;
  showPasswordLabel: string;
  hidePasswordLabel: string;
};

/** A password field with a labelled, keyboard-operable reveal/re-hide button. */
export function PasswordInput({
  id,
  ariaLabel,
  showPasswordLabel,
  hidePasswordLabel,
  ...inputProps
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="password-field">
      <input {...inputProps} id={id} aria-label={ariaLabel} type={visible ? 'text' : 'password'} />
      <button
        type="button"
        className="password-visibility"
        aria-controls={id}
        disabled={inputProps.disabled}
        onClick={() => setVisible((shown) => !shown)}
      >
        {visible ? hidePasswordLabel : showPasswordLabel}
      </button>
    </div>
  );
}
