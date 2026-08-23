import React from 'react';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';
import { useToastStore } from '../../store/useToastStore';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useToastStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      {toasts.map((t) => {
        let Icon = CheckCircle2;
        let border = 'border-emerald-500/30 bg-emerald-950/90 text-emerald-100';
        let iconColor = 'text-emerald-400';

        if (t.type === 'error') {
          Icon = AlertCircle;
          border = 'border-rose-500/30 bg-rose-950/90 text-rose-100';
          iconColor = 'text-rose-400';
        } else if (t.type === 'warning') {
          Icon = AlertTriangle;
          border = 'border-amber-500/30 bg-amber-950/90 text-amber-100';
          iconColor = 'text-amber-400';
        } else if (t.type === 'info') {
          Icon = Info;
          border = 'border-blue-500/30 bg-blue-950/90 text-blue-100';
          iconColor = 'text-blue-400';
        }

        return (
          <div
            key={t.id}
            className={`
              pointer-events-auto flex items-start gap-3 p-4 rounded-sm border shadow-lg backdrop-blur-md transition-all duration-300 animate-slide-up
              ${border}
            `}
          >
            <Icon className={`w-5 h-5 flex-shrink-0 mt-0.5 ${iconColor}`} />
            <div className="flex-1 text-xs">
              <p className="font-semibold text-sm">{t.title}</p>
              {t.description && <p className="mt-1 opacity-90 leading-relaxed">{t.description}</p>}
            </div>
            <button
              onClick={() => removeToast(t.id)}
              className="text-white/60 hover:text-white p-1 rounded-xs transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
