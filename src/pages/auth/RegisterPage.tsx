import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, User, Phone, Check } from 'lucide-react';
import { authService } from '../../services/authService';
import { useAuthStore } from '../../store/useAuthStore';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { login: storeLogin } = useAuthStore();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    termsAccepted: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isLoading, setIsLoading] = useState(false);

  const validate = () => {
    const errs: { [key: string]: string } = {};

    if (!formData.firstName.trim()) errs.firstName = 'First name is required.';
    if (!formData.lastName.trim()) errs.lastName = 'Last name is required.';

    if (!formData.email.trim()) {
      errs.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }

    if (!formData.password) {
      errs.password = 'Password is required.';
    } else if (formData.password.length < 6) {
      errs.password = 'Password must be at least 6 characters.';
    }

    if (formData.password !== formData.confirmPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    }

    if (!formData.termsAccepted) {
      errs.terms = 'You must accept the terms of service to create an account.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    try {
      const { user, token } = await authService.register({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
      });

      storeLogin(user, token);
      navigate('/account');
    } catch (err: any) {
      setErrors({ email: 'Registration failed. Try another email address.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-12 space-y-8 animate-fade-in">
      <div className="text-center space-y-2">
        <span className="text-xs uppercase tracking-[0.3em] text-champagne-600 font-semibold block">
          Become an Aurelia Collector
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-light text-charcoal-900">
          Create Your Account
        </h1>
        <p className="text-xs text-charcoal-500 max-w-xs mx-auto leading-relaxed">
          Unlock private vault previews, bespoke gift concierge services, and order tracking.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 bg-ivory-50 p-6 sm:p-8 rounded-sm border border-ivory-300 shadow-luxury">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="First Name *"
            placeholder="Eleanor"
            value={formData.firstName}
            onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
            error={errors.firstName}
            leftIcon={<User className="w-4 h-4" />}
            required
          />
          <Input
            label="Last Name *"
            placeholder="Vance"
            value={formData.lastName}
            onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
            error={errors.lastName}
            required
          />
        </div>

        <Input
          label="Email Address *"
          type="email"
          placeholder="eleanor@example.com"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          error={errors.email}
          leftIcon={<Mail className="w-4 h-4" />}
          required
        />

        <Input
          label="Phone Number (Optional)"
          type="tel"
          placeholder="+1 (555) 234-5678"
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          leftIcon={<Phone className="w-4 h-4" />}
        />

        <Input
          label="Password *"
          type={showPassword ? 'text' : 'password'}
          placeholder="At least 6 characters"
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          error={errors.password}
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

        <Input
          label="Confirm Password *"
          type={showPassword ? 'text' : 'password'}
          placeholder="Re-enter password"
          value={formData.confirmPassword}
          onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
          error={errors.confirmPassword}
          leftIcon={<Lock className="w-4 h-4" />}
          required
        />

        <div className="space-y-1 pt-2">
          <label className="flex items-start gap-2 cursor-pointer select-none text-xs text-charcoal-700 leading-relaxed">
            <input
              type="checkbox"
              checked={formData.termsAccepted}
              onChange={(e) => setFormData({ ...formData, termsAccepted: e.target.checked })}
              className="rounded-xs border-ivory-400 text-champagne-600 focus:ring-champagne-400 mt-0.5"
            />
            <span>
              I agree to the <a href="#terms" className="text-champagne-600 underline">Terms of Service</a> and <a href="#privacy" className="text-champagne-600 underline">Privacy Policy</a>.
            </span>
          </label>
          {errors.terms && <p className="text-xs text-rose-600 font-medium">{errors.terms}</p>}
        </div>

        <Button
          type="submit"
          variant="gold"
          size="lg"
          fullWidth
          isLoading={isLoading}
          className="mt-4"
        >
          Create Collector Account
        </Button>

        <div className="pt-4 border-t border-ivory-200 text-center text-xs text-charcoal-600">
          <p>
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-champagne-600 hover:underline">
              Sign In Here
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
};
