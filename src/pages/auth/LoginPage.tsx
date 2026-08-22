import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, Shield, UserCheck, Sparkles, AlertCircle } from 'lucide-react';
import { authService } from '../../services/authService';
import { useAuthStore } from '../../store/useAuthStore';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '/account';

  const { login: storeLogin } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [generalError, setGeneralError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const validate = () => {
    let valid = true;
    setEmailError('');
    setPasswordError('');
    setGeneralError('');

    if (!email.trim()) {
      setEmailError('Email address is required.');
      valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setEmailError('Please enter a valid email address.');
      valid = false;
    }

    if (!password) {
      setPasswordError('Password is required.');
      valid = false;
    }

    return valid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    try {
      const { user, token } = await authService.login(email, password);
      storeLogin(user, token);
      navigate(redirectUrl);
    } catch (err: any) {
      setGeneralError('Invalid email or password. Try one of our demo accounts below.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFillDemo = (type: 'customer' | 'admin') => {
    if (type === 'customer') {
      setEmail('customer@aurelia.com');
      setPassword('Customer@123');
    } else {
      setEmail('admin@aurelia.com');
      setPassword('Admin@123');
    }
    setEmailError('');
    setPasswordError('');
    setGeneralError('');
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 space-y-8 animate-fade-in">
      <div className="text-center space-y-2">
        <span className="text-xs uppercase tracking-[0.3em] text-champagne-600 font-semibold block">
          Client Portal Access
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-light text-charcoal-900">
          Sign In to Aurelia
        </h1>
        <p className="text-xs text-charcoal-500 max-w-xs mx-auto leading-relaxed">
          Access your order status, bespoke wishlist, saved addresses, and vault privileges.
        </p>
      </div>

      {/* Demo Accounts Callout Card */}
      <div className="p-4 bg-champagne-50 border border-champagne-300 rounded-sm space-y-3 shadow-xs">
        <div className="flex items-center gap-2 text-champagne-900 font-semibold text-xs uppercase tracking-wider">
          <Sparkles className="w-4 h-4 text-champagne-600" />
          <span>Development Demo Accounts</span>
        </div>
        <p className="text-[11px] text-champagne-800 leading-relaxed font-light">
          Click either button below to auto-fill development credentials for instant testing:
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => handleFillDemo('customer')}
            className="flex-1 py-1.5 px-2 bg-ivory-50 border border-champagne-400 text-charcoal-800 text-[11px] font-semibold rounded-xs hover:bg-champagne-100 transition-colors flex items-center justify-center gap-1"
          >
            <UserCheck className="w-3 h-3 text-champagne-600" />
            <span>Customer Demo</span>
          </button>

          <button
            type="button"
            onClick={() => handleFillDemo('admin')}
            className="flex-1 py-1.5 px-2 bg-charcoal-800 text-ivory-50 text-[11px] font-semibold rounded-xs hover:bg-charcoal-900 transition-colors flex items-center justify-center gap-1"
          >
            <Shield className="w-3 h-3 text-champagne-400" />
            <span>Admin Demo</span>
          </button>
        </div>
      </div>

      {generalError && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{generalError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 bg-ivory-50 p-6 rounded-sm border border-ivory-300 shadow-luxury">
        <Input
          label="Email Address"
          type="email"
          placeholder="customer@aurelia.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={emailError}
          leftIcon={<Mail className="w-4 h-4" />}
          required
        />

        <Input
          label="Password"
          type={showPassword ? 'text' : 'password'}
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={passwordError}
          leftIcon={<Lock className="w-4 h-4" />}
          rightIcon={
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="text-charcoal-400 hover:text-charcoal-800 focus:outline-none"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          }
          required
        />

        <div className="flex items-center justify-between text-xs pt-1">
          <label className="flex items-center gap-2 cursor-pointer select-none text-charcoal-700">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="rounded-xs border-ivory-400 text-champagne-600 focus:ring-champagne-400"
            />
            <span>Remember me</span>
          </label>

          <Link to="/forgot-password" className="text-champagne-600 hover:underline font-semibold">
            Forgot password?
          </Link>
        </div>

        <Button
          type="submit"
          variant="gold"
          size="lg"
          fullWidth
          isLoading={isLoading}
          className="mt-4"
        >
          Sign In to Account
        </Button>

        <div className="pt-4 border-t border-ivory-200 text-center text-xs text-charcoal-600 space-y-2">
          <p>
            Don't have an account yet?{' '}
            <Link to="/register" className="font-semibold text-champagne-600 hover:underline">
              Create an Account
            </Link>
          </p>
          <p>
            <Link to="/shop" className="text-charcoal-400 hover:text-charcoal-800">
              Continue browsing as Guest &rarr;
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
};
