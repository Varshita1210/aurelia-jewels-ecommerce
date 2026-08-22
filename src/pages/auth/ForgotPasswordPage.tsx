import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, CheckCircle2, ArrowLeft } from 'lucide-react';
import { authService } from '../../services/authService';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setIsLoading(true);
    const res = await authService.forgotPassword(email.trim());
    setIsLoading(false);
    setIsSuccess(true);
    setMessage(res.message);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 space-y-8 animate-fade-in">
      <div className="text-center space-y-2">
        <span className="text-xs uppercase tracking-[0.3em] text-champagne-600 font-semibold block">
          Password Recovery
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-light text-charcoal-900">
          Reset Your Password
        </h1>
        <p className="text-xs text-charcoal-500 max-w-xs mx-auto leading-relaxed">
          Enter your registered email address and we'll send password reset instructions.
        </p>
      </div>

      {isSuccess ? (
        <div className="p-6 bg-ivory-50 border border-champagne-300 rounded-sm space-y-4 text-center shadow-luxury">
          <div className="w-12 h-12 bg-champagne-100 text-champagne-700 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h3 className="font-serif text-xl font-semibold text-charcoal-900">Instructions Sent</h3>
          <p className="text-xs text-charcoal-600 leading-relaxed font-light">{message}</p>
          <div className="pt-4 border-t border-ivory-200">
            <Link
              to="/login"
              className="inline-flex items-center text-xs font-semibold uppercase tracking-widest text-champagne-600 hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Return to Login
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 bg-ivory-50 p-6 rounded-sm border border-ivory-300 shadow-luxury">
          <Input
            label="Registered Email Address"
            type="email"
            placeholder="customer@aurelia.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            leftIcon={<Mail className="w-4 h-4" />}
            required
          />

          <Button type="submit" variant="gold" size="lg" fullWidth isLoading={isLoading}>
            Send Reset Instructions
          </Button>

          <div className="pt-4 border-t border-ivory-200 text-center text-xs text-charcoal-600">
            <Link to="/login" className="inline-flex items-center text-charcoal-500 hover:text-charcoal-900">
              <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Back to Login
            </Link>
          </div>
        </form>
      )}
    </div>
  );
};
