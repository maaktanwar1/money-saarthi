// Toast system – Sonner-based (zero MUI)
// Same API: toast({ title, description, variant }) and useToast()
import { toast as sonnerToast, Toaster } from 'sonner';

// Map variant → sonner method
const variantMethod = {
  default: 'message',
  info: 'info',
  success: 'success',
  warning: 'warning',
  error: 'error',
  destructive: 'error',
};

function toast({ title, description, variant = 'default', ...rest }) {
  const method = variantMethod[variant] || 'message';
  const msg = title || description || '';
  const opts = {};
  if (title && description) {
    opts.description = description;
  }
  return sonnerToast[method](msg, { ...opts, ...rest });
}

function useToast() {
  return {
    toast,
    dismiss: (id) => sonnerToast.dismiss(id),
    toasts: [],          // kept for compat – Sonner manages its own list
  };
}

// Drop-in replacement rendered in App.js
export const ToastContainer = () => (
  <Toaster
    position="bottom-right"
    toastOptions={{
      style: {
        background: 'rgba(24,24,27,0.92)',
        backdropFilter: 'blur(16px)',
        border: '1px solid rgba(255,255,255,0.08)',
        color: '#fafafa',
        fontFamily: "'DM Sans', sans-serif",
      },
    }}
    richColors
    closeButton
  />
);

export { useToast, toast };
