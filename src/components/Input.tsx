import type { ChangeEvent } from 'react';

interface InputProps {
  label: string;
  type?: 'text' | 'number' | 'email' | 'password' | 'date' | 'datetime-local';
  name: string;
  value: string | number;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  error?: string;
}

export default function Input({ label, type = 'text', name, value, onChange, placeholder, error }: InputProps) {
  return (
    <div className="mb-3">
      <label htmlFor={name} className="form-label">{label}</label>
      <input
        id={name}
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`form-control ${error ? 'is-invalid' : ''}`}
      />
      {error && <div className="invalid-feedback">{error}</div>}
    </div>
  );
}
