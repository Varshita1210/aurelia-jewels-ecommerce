import React, { useState, useEffect } from 'react';
import { Sparkles, Shield } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { contentService } from '../../services/contentService';

export interface AnnouncementBarProps {
  message?: string;
  code?: string;
}

export const AnnouncementBar: React.FC<AnnouncementBarProps> = ({
  message: initialMessage = "Complimentary insured shipping on orders over ₹5,000",
  code = "AURELIA10",
}) => {
  const { user, isAdmin, setRole } = useAuthStore();
  const [liveMessage, setLiveMessage] = useState(initialMessage);

  useEffect(() => {
    contentService.getPublicHomeContent().then((res) => {
      if (res?.announcement?.message) {
        setLiveMessage(res.announcement.message);
      }
    });
  }, []);

  return (
    <div className="bg-charcoal-900 text-ivory-100 text-[11px] font-medium tracking-widest uppercase py-2 px-4 border-b border-champagne-500/20 flex items-center justify-between sm:justify-center relative z-50">
      <div className="flex items-center justify-center gap-2 w-full text-center">
        <Sparkles className="w-3.5 h-3.5 text-champagne-400 hidden sm:inline" />
        <span>
          {liveMessage} &bull; Use code <strong className="text-champagne-300 font-bold">{code}</strong> for 10% OFF
        </span>
      </div>

      {/* Role Switcher Pill for Client & Dev Testing */}
      <div className="absolute right-4 hidden md:flex items-center gap-1.5 bg-charcoal-800 border border-champagne-400/40 rounded-full px-2.5 py-0.5 text-[10px] lowercase text-ivory-200 shadow-xs">
        <Shield className="w-3 h-3 text-champagne-400" />
        <span className="capitalize font-semibold text-champagne-300">{user?.role || 'Guest'}</span>
        <button
          onClick={() => setRole(isAdmin ? 'CUSTOMER' : 'ADMIN')}
          className="ml-1 text-[9px] bg-champagne-400 text-charcoal-900 px-1.5 py-0.5 rounded-full uppercase tracking-tighter hover:bg-champagne-300 font-bold transition-colors"
          title="Switch role view"
        >
          Switch to {isAdmin ? 'Customer' : 'Admin'}
        </button>
      </div>
    </div>
  );
};
