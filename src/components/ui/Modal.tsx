import React from 'react';
import { X } from 'lucide-react';
import { clsx } from 'clsx';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showCloseButton?: boolean;
}

const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  showCloseButton = true,
}) => {
  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-2xl',
    lg: 'max-w-4xl',
    xl: 'max-w-6xl',
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50"
      onClick={handleBackdropClick}
    >
      <div className={clsx('bg-white border-2 border-brutalist-black shadow-brutal p-6 w-full max-h-[90vh] overflow-y-auto', sizeClasses[size])}>
        {/* Header */}
        {(title || showCloseButton) && (
          <div className="flex items-center justify-between mb-6 border-b-2 border-gray-200 pb-4">
            {title && (
              <h2 className="text-2xl font-bold text-primary">
                {title}
              </h2>
            )}
            
            {showCloseButton && (
              <button 
                onClick={onClose}
                className="p-2 rounded-full text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-colors"
                aria-label="Close"
              >
                <X className="w-6 h-6" />
              </button>
            )}
          </div>
        )}
        
        {/* Content */}
        <div className="text-gray-800">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;
