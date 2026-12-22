import React from 'react';
import { X, CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';

export const ToastStack: React.FC = () => {
  const { toasts, dismissToast } = useStore();
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2.5rem)]"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="animate-toast flex items-start gap-3 bg-[#142C24] text-[#F8F5EC] border border-[#C8A96B]/40 px-4 py-3 text-sm"
        >
          {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-[#C8A96B] shrink-0 mt-0.5" />}
          {toast.type === 'error' && <AlertCircle className="w-4 h-4 text-[#E5A9A9] shrink-0 mt-0.5" />}
          {toast.type === 'info' && <Info className="w-4 h-4 text-[#C8A96B] shrink-0 mt-0.5" />}
          <span className="flex-1 leading-snug">{toast.text}</span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Đóng thông báo"
            className="text-[#F8F5EC]/70 hover:text-white shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
