import React, { useRef, useCallback } from 'react';

interface OTPInputProps {
  length?: number;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  error?: boolean;
}

/**
 * OTPInput
 * Renders N individual digit boxes. Handles paste, backspace navigation,
 * and auto-advance. Purposely agnostic of validation — parent controls that.
 */
export const OTPInput: React.FC<OTPInputProps> = ({
  length = 6,
  value,
  onChange,
  disabled = false,
  error = false,
}) => {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const digits = value.split('').slice(0, length);
  while (digits.length < length) digits.push('');

  const focus = (index: number) => {
    inputRefs.current[Math.max(0, Math.min(index, length - 1))]?.focus();
  };

  const handleChange = useCallback(
    (index: number, char: string) => {
      if (!/^\d?$/.test(char)) return;
      const next = [...digits];
      next[index] = char;
      onChange(next.join(''));
      if (char && index < length - 1) focus(index + 1);
    },
    [digits, onChange, length]
  );

  const handleKeyDown = useCallback(
    (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Backspace') {
        if (digits[index]) {
          const next = [...digits];
          next[index] = '';
          onChange(next.join(''));
        } else {
          focus(index - 1);
        }
      } else if (e.key === 'ArrowLeft') {
        focus(index - 1);
      } else if (e.key === 'ArrowRight') {
        focus(index + 1);
      }
    },
    [digits, onChange]
  );

  const handlePaste = useCallback(
    (e: React.ClipboardEvent) => {
      e.preventDefault();
      const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
      onChange(pasted.padEnd(length, '').slice(0, length));
      focus(Math.min(pasted.length, length - 1));
    },
    [onChange, length]
  );

  return (
    <div className="d-flex gap-2 justify-content-center">
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={el => {
            inputRefs.current[i] = el;
          }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={digit}
          disabled={disabled}
          className={`otp-input form-control ${error ? 'border-danger' : ''}`}
          onChange={e => handleChange(i, e.target.value)}
          onKeyDown={e => handleKeyDown(i, e)}
          onPaste={handlePaste}
          onFocus={e => e.target.select()}
          aria-label={`Digit ${i + 1} of ${length}`}
        />
      ))}
    </div>
  );
};
