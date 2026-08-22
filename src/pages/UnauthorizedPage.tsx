import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useAuthStore } from '../store/useAuthStore';

export const UnauthorizedPage: React.FC = () => {
  const navigate = useNavigate();
  const { setRole } = useAuthStore();

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 space-y-6 animate-fade-in">
      <div className="p-4 rounded-full bg-rose-100 text-rose-700 border border-rose-200">
        <ShieldAlert className="w-10 h-10" />
      </div>

      <div className="space-y-2">
        <span className="text-xs uppercase tracking-[0.3em] text-rose-700 font-semibold block">
          403 Access Denied
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-light text-charcoal-900">
          Admin Credentials Required
        </h1>
        <p className="text-xs sm:text-sm text-charcoal-500 max-w-md mx-auto leading-relaxed">
          The administrative portal is restricted to authorized store managers. Normal customer accounts do not have permission to view or edit store settings.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
        <Button variant="primary" size="md" onClick={() => navigate('/')}>
          Return to Storefront
        </Button>
        <Button
          variant="gold"
          size="md"
          onClick={() => {
            setRole('ADMIN');
            navigate('/admin');
          }}
        >
          Switch Persona to Admin
        </Button>
      </div>
    </div>
  );
};
