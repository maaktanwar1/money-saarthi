// Modal Component - Pure Tailwind CSS with glassmorphism
import { useEffect, useCallback } from 'react';
import { X } from 'lucide-react';
import { Button } from './index';

const sizeMap = {
  sm: 'max-w-sm',
  default: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  full: 'max-w-3xl',
};

export const Modal = ({
  isOpen,
  onClose,
  title,
  description,
  children,
  size = 'default',
  showClose = true,
  className = '',
}) => {
  const maxWidthClass = sizeMap[size] || sizeMap.default;

  // Close on Escape key
  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Escape') onClose?.();
    },
    [onClose],
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, handleKeyDown]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className={`relative w-full ${maxWidthClass} rounded-2xl border border-white/[0.08] bg-[rgba(24,24,27,0.85)] backdrop-blur-xl shadow-2xl animate-in fade-in zoom-in-95 duration-200 ${className}`}
      >
        {/* Header */}
        {(title || showClose) && (
          <div className="flex items-start justify-between gap-2 px-6 pt-5 pb-2">
            <div>
              {title && (
                <h2 className="text-base font-semibold text-[#fafafa]">{title}</h2>
              )}
              {description && (
                <p className="mt-0.5 text-sm text-[#a1a1aa]">{description}</p>
              )}
            </div>
            {showClose && (
              <button
                onClick={onClose}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-[#71717a] transition-colors hover:bg-white/10 hover:text-[#fafafa]"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>
        )}

        {/* Content */}
        <div className="px-6 pb-6 pt-2 overflow-y-auto max-h-[70vh]">{children}</div>
      </div>
    </div>
  );
};

// Confirmation Dialog
export const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'default',
}) => (
  <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
    <p className="text-sm text-[#a1a1aa] mb-5">{message}</p>
    <div className="flex items-center justify-end gap-2">
      <Button variant="outline" onClick={onClose}>
        {cancelText}
      </Button>
      <Button
        variant={variant === 'destructive' ? 'destructive' : 'default'}
        onClick={() => {
          onConfirm();
          onClose();
        }}
      >
        {confirmText}
      </Button>
    </div>
  </Modal>
);

export default Modal;
