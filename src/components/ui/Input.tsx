import React from 'react';
import { clsx } from 'clsx';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

const Input: React.FC<InputProps> = ({
  label,
  error,
  helperText,
  className,
  id,
  ...props
}) => {
  const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="block font-medium mb-2 text-gray-800">
          {label}
        </label>
      )}
      
      <input
        id={inputId}
        className={clsx(
          'w-full px-4 py-2 border-2 border-brutalist-black bg-white text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-150',
          error && 'border-error focus:ring-error focus:border-error',
          className
        )}
        {...props}
      />
      
      {error && (
        <p className="mt-1 text-sm text-error font-medium">
          {error}
        </p>
      )}
      
      {helperText && !error && (
        <p className="mt-1 text-sm text-gray-600">
          {helperText}
        </p>
      )}
    </div>
  );
};

export default Input;
