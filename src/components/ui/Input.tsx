import { forwardRef } from 'react';
import { motion } from 'framer-motion';

interface InputProps {
  error?: boolean;
  className?: string;
  type?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  disabled?: boolean;
  autoComplete?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className = '', error, disabled, ...props }, ref) => {
    return (
      <motion.input
        ref={ref}
        className={`
          w-full px-4 py-3 sm:px-5 sm:py-4 rounded-lg border-2 bg-white text-base sm:text-lg text-ink
          outline-none transition-[border-color,box-shadow] duration-200
          shadow-[inset_0_1px_2px_rgba(31,42,30,0.08)]
          placeholder:text-gray-500
          focus:ring-4
          ${error
            ? 'border-red-500 focus:ring-red-100'
            : 'border-primary-900/20 hover:border-primary-900/35 focus:border-primary-600 focus:ring-brass-200/70'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          ${className}
        `}
        disabled={disabled}
        animate={error ? { x: [0, -5, 5, -5, 5, 0] } : {}}
        transition={error ? { duration: 0.4 } : {}}
        {...props}
      />
    );
  }
);

Input.displayName = 'Input';
