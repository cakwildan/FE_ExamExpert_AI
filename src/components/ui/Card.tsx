import React from 'react';
import { clsx } from 'clsx';

interface CardProps {
  children: React.ReactNode;
  variant?: 'default' | 'primary' | 'secondary' | 'accent' | 'gradient';
  className?: string;
  title?: string;
  subtitle?: string;
}

const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  className,
  title,
  subtitle,
}) => {
  const variantClasses = {
    default: 'bg-white border-2 border-brutalist-black shadow-brutalist p-6',
    primary: 'bg-primary text-white border-2 border-brutalist-black shadow-brutalist p-6',
    secondary: 'bg-secondary text-white border-2 border-brutalist-black shadow-brutalist p-6',
    accent: 'bg-accent text-white border-2 border-brutalist-black shadow-brutalist p-6',
    gradient: 'bg-gradient-to-br from-primary to-secondary text-white border-2 border-brutalist-black shadow-brutalist p-6',
  };

  return (
    <div className={clsx(variantClasses[variant], className)}>
      {(title || subtitle) && (
        <div className="mb-4 border-b-2 border-current pb-4">
          {title && (
            <h3 className="text-xl font-bold">
              {title}
            </h3>
          )}
          {subtitle && (
            <p className="text-sm mt-1 opacity-80">
              {subtitle}
            </p>
          )}
        </div>
      )}
      {children}
    </div>
  );
};

export default Card;
