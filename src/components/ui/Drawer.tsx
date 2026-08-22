import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  position?: 'right' | 'left';
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

export const Drawer: React.FC<DrawerProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  position = 'right',
  children,
  footer,
  size = 'md',
}) => {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeMap = {
    sm: 'max-w-xs',
    md: 'max-w-md',
    lg: 'max-w-lg',
  };

  const positionClasses = position === 'right' ? 'right-0' : 'left-0';

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-charcoal-900/60 backdrop-blur-xs transition-opacity animate-fade-in"
        onClick={onClose}
      />

      {/* Drawer Container */}
      <div className={`fixed inset-y-0 ${positionClasses} flex max-w-full z-10`}>
        <div
          className={`
            w-screen ${sizeMap[size]} bg-ivory-50 shadow-luxury-lg border-l border-ivory-300
            flex flex-col transform transition-transform duration-300 ease-in-out animate-fade-in
          `}
        >
          {/* Header */}
          <div className="p-6 border-b border-ivory-300 flex items-center justify-between bg-ivory-100">
            <div>
              {title && (
                <h3 className="font-serif text-xl font-semibold text-charcoal-800 tracking-wide">
                  {title}
                </h3>
              )}
              {subtitle && <p className="text-xs text-charcoal-500 mt-0.5">{subtitle}</p>}
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full text-charcoal-400 hover:text-charcoal-800 hover:bg-ivory-200 transition-colors"
              aria-label="Close panel"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-6">{children}</div>

          {/* Footer (e.g., checkout subtotal) */}
          {footer && (
            <div className="p-6 border-t border-ivory-300 bg-ivory-100/70">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
