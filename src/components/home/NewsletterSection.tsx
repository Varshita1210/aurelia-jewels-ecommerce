import React, { useState } from 'react';
import { Mail, CheckCircle2, AlertCircle, Send } from 'lucide-react';
import { Button } from '../ui/Button';

export const NewsletterSection: React.FC = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const validateEmail = (val: string) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(val);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }

    if (!validateEmail(email.trim())) {
      setError('Please enter a valid email address (e.g., name@domain.com).');
      return;
    }

    setIsLoading(true);

    // Simulate API newsletter registration
    setTimeout(() => {
      setIsLoading(false);
      setIsSuccess(true);
      setEmail('');
    }, 800);
  };

  return (
    <section className="bg-charcoal-900 text-ivory-50 py-20 border-t border-champagne-500/20">
      <div className="max-w-3xl mx-auto px-4 text-center space-y-6">
        <div className="w-12 h-12 rounded-full bg-charcoal-800 text-champagne-400 border border-champagne-400/30 flex items-center justify-center mx-auto">
          <Mail className="w-6 h-6" />
        </div>

        <div className="space-y-2">
          <span className="text-xs uppercase tracking-[0.3em] text-champagne-400 font-semibold block">
            Private Circle Access
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl font-light">
            Stay in the Aurelia circle.
          </h2>
          <p className="text-xs sm:text-sm text-ivory-200/80 font-light max-w-md mx-auto leading-relaxed pt-1">
            Be the first to discover new collections, exclusive pieces, and private offers.
          </p>
        </div>

        {isSuccess ? (
          <div className="p-4 rounded-sm bg-charcoal-800 border border-champagne-400/40 text-champagne-300 text-xs flex items-center justify-center gap-2 max-w-md mx-auto animate-fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>Welcome to the Aurelia Circle. Check your inbox for your private welcome gift.</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="max-w-md mx-auto space-y-3">
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                placeholder="Enter your email address..."
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                className={`
                  flex-1 bg-charcoal-800 border text-ivory-50 text-xs px-4 py-3 rounded-sm
                  placeholder:text-charcoal-500 focus:outline-none transition-colors
                  ${error ? 'border-rose-500 focus:border-rose-500' : 'border-charcoal-700 focus:border-champagne-400'}
                `}
              />
              <Button
                type="submit"
                variant="gold"
                size="md"
                isLoading={isLoading}
                className="whitespace-nowrap"
              >
                <span>Subscribe</span>
                <Send className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </div>

            {error && (
              <div className="flex items-center justify-center gap-1.5 text-rose-400 text-xs">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{error}</span>
              </div>
            )}
          </form>
        )}
      </div>
    </section>
  );
};
