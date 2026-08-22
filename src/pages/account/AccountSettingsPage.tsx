import React, { useState } from 'react';
import { CheckCircle2, User, Mail, Phone, Lock } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

export const AccountSettingsPage: React.FC = () => {
  const { user, updateUser } = useAuthStore();

  const [firstName, setFirstName] = useState(user?.firstName || user?.name.split(' ')[0] || '');
  const [lastName, setLastName] = useState(user?.lastName || user?.name.split(' ').slice(1).join(' ') || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');

  const [isSaved, setIsSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    setTimeout(() => {
      updateUser({
        firstName,
        lastName,
        name: `${firstName} ${lastName}`.trim(),
        email,
        phone,
      });
      setIsLoading(false);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3000);
    }, 400);
  };

  return (
    <div className="space-y-6 max-w-xl animate-fade-in">
      <div className="border-b border-ivory-300 pb-4">
        <h2 className="font-serif text-3xl font-normal text-charcoal-900">Account Settings</h2>
        <p className="text-xs text-charcoal-500 font-light mt-1">
          Update personal information, contact phone, and security preferences.
        </p>
      </div>

      {isSaved && (
        <div className="p-3 bg-champagne-50 border border-champagne-300 rounded-sm text-champagne-900 text-xs font-semibold flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-champagne-600" />
          <span>Your account settings have been updated successfully.</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 bg-ivory-50 p-6 sm:p-8 rounded-sm border border-ivory-300 shadow-luxury">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="First Name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            leftIcon={<User className="w-4 h-4" />}
            required
          />
          <Input
            label="Last Name"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            required
          />
        </div>

        <Input
          label="Email Address"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          leftIcon={<Mail className="w-4 h-4" />}
          required
        />

        <Input
          label="Phone Number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          leftIcon={<Phone className="w-4 h-4" />}
        />

        <Button type="submit" variant="gold" size="lg" fullWidth isLoading={isLoading} className="mt-4">
          Save Profile Changes
        </Button>
      </form>
    </div>
  );
};
