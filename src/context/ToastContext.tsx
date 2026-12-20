import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: string;
  message: string;
  title?: string;
  type: ToastType;
  duration?: number;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType, title?: string, duration?: number) => void;
  showSuccess: (message: string, title?: string) => void;
  showError: (message: string, title?: string) => void;
  showWarning: (message: string, title?: string) => void;
  showInfo: (message: string, title?: string) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastType = 'info', title?: string, duration: number = 3800) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const newToast: ToastItem = { id, message, title, type, duration };

      setToasts((prev) => [...prev.slice(-4), newToast]); // Giữ tối đa 5 toast cùng lúc

      if (duration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, duration);
      }
    },
    [removeToast]
  );

  const showSuccess = useCallback(
    (message: string, title?: string) => showToast(message, 'success', title),
    [showToast]
  );
  const showError = useCallback(
    (message: string, title?: string) => showToast(message, 'error', title),
    [showToast]
  );
  const showWarning = useCallback(
    (message: string, title?: string) => showToast(message, 'warning', title),
    [showToast]
  );
  const showInfo = useCallback(
    (message: string, title?: string) => showToast(message, 'info', title),
    [showToast]
  );

  return (
    <ToastContext.Provider
      value={{ showToast, showSuccess, showError, showWarning, showInfo, removeToast }}
    >
      {children}

      {/* Floating Toast Container */}
      <aside
        aria-live="polite"
        aria-atomic="false"
        className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] inset-x-4 sm:bottom-5 sm:left-auto sm:right-5 sm:w-full z-[9999] flex flex-col gap-2.5 sm:max-w-sm pointer-events-none"
      >
        {toasts.map((toast) => {
          const isSuccess = toast.type === 'success';
          const isError = toast.type === 'error';
          const isWarning = toast.type === 'warning';
          const isInfo = toast.type === 'info';

          return (
            <div
              key={toast.id}
              role="status"
              className={`pointer-events-auto p-3.5 sm:p-4 rounded-2xl border backdrop-blur-md max-md:backdrop-blur-sm ring-1 ring-inset ring-white/5 shadow-xl flex items-start gap-3 transition-colors duration-200 hh-toast-in ${
                isSuccess
                  ? 'bg-[#100B1A]/90 border-emerald-500/40 text-emerald-200 shadow-emerald-950/30'
                  : isError
                  ? 'bg-[#100B1A]/90 border-rose-500/40 text-rose-200 shadow-rose-950/30'
                  : isWarning
                  ? 'bg-[#100B1A]/90 border-amber-500/40 text-amber-200 shadow-amber-950/30'
                  : 'bg-[#100B1A]/90 border-[#FF3CA6]/40 text-[#FFA8DC] shadow-black/50'
              }`}
            >
              <div className="shrink-0 mt-0.5">
                {isSuccess && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
                {isError && <AlertCircle className="w-5 h-5 text-rose-400" />}
                {isWarning && <AlertTriangle className="w-5 h-5 text-amber-400" />}
                {isInfo && <Info className="w-5 h-5 text-[#FFA8DC]" />}
              </div>

              <div className="flex-1 overflow-hidden space-y-0.5">
                {toast.title && (
                  <h4 className="text-xs font-bold text-[#F8F5FF] tracking-wide uppercase">
                    {toast.title}
                  </h4>
                )}
                <p className="text-xs sm:text-sm text-[#CEC4E8] leading-snug">
                  {toast.message}
                </p>
              </div>

              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                aria-label="Đóng thông báo"
                className="shrink-0 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </aside>
    </ToastContext.Provider>
  );
};

export const useToast = (): ToastContextValue => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
