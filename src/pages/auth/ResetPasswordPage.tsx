import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, CheckCircle2 } from 'lucide-react';
import { authService } from '../../services/authService';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

export const ResetPasswordPage: React.FC = () => {
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    await authService.resetPassword('mock-token', password);
    setIsLoading(false);
    setIsSuccess(true);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 space-y-8 animate-fade-in">
      <div className="text-center space-y-2">
        <span className="text-xs uppercase tracking-[0.3em] text-champagne-600 font-semibold block">
          Secure Password Reset
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-light text-charcoal-900">
          Set New Password
        </h1>
      </div>

      {isSuccess ? (
        <div className="p-6 bg-ivory-50 border border-champagne-300 rounded-sm space-y-4 text-center shadow-luxury">
          <div className="w-12 h-12 bg-champagne-100 text-champagne-700 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h3 className="font-serif text-xl font-semibold text-charcoal-900">Password Reset Successful</h3>
          <p className="text-xs text-charcoal-600 font-light">Your password has been updated. Please sign in with your new credentials.</p>
          <Button variant="gold" size="lg" fullWidth onClick={() => navigate('/login')}>
            Proceed to Login
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 bg-ivory-50 p-6 rounded-sm border border-ivory-300 shadow-luxury">
          <Input
            label="New Password"
            type={showPassword ? 'text' : 'password'}
            placeholder="At least 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            leftIcon={<Lock className="w-4 h-4" />}
            rightIcon={
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-charcoal-400 hover:text-charcoal-800"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            }
            required
          />

          <Input
            label="Confirm New Password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Re-enter password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            error={error}
            leftIcon={<Lock className="w-4 h-4" />}
            required
          />

          <Button type="submit" variant="gold" size="lg" fullWidth isLoading={isLoading}>
            Update Password
          </Button>
        </form>
      )}
    </div>
  );
};
