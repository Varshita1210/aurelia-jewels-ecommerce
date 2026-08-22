import { User, Address, UserRole } from '../types';

const TOKEN_KEY = 'aurelia_auth_token';
const USER_KEY = 'aurelia_auth_user';

export const DEMO_CUSTOMER_USER: User = {
  id: 'usr-customer-1',
  firstName: 'Eleanor',
  lastName: 'Vance',
  name: 'Eleanor Vance',
  email: 'customer@aurelia.com',
  role: 'CUSTOMER',
  phone: '+1 (555) 234-5678',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300',
  createdAt: '2024-01-15',
  addresses: [
    {
      id: 'addr-1',
      name: 'Eleanor Vance',
      phone: '+1 (555) 234-5678',
      street: '742 Fifth Avenue, Apt 12B',
      city: 'New York',
      state: 'NY',
      postalCode: '10019',
      country: 'United States',
      isDefault: true,
    },
    {
      id: 'addr-2',
      name: 'Eleanor Vance (Summer)',
      phone: '+1 (555) 987-1234',
      street: '15 Ocean Drive',
      city: 'East Hampton',
      state: 'NY',
      postalCode: '11937',
      country: 'United States',
      isDefault: false,
    },
  ],
};

export const DEMO_ADMIN_USER: User = {
  id: 'usr-admin-1',
  firstName: 'Aurelia',
  lastName: 'Admin',
  name: 'Aurelia Admin',
  email: 'admin@aurelia.com',
  role: 'ADMIN',
  phone: '+1 (555) 987-6543',
  avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300',
  createdAt: '2023-11-01',
};

/**
 * AuthService Interface Abstraction
 * 
 * Decouples frontend UI from the underlying auth provider.
 * Currently uses client mock storage, but structured asynchronously so replacing
 * with `fetch('/api/auth/*')` later requires zero UI changes!
 */
export const authService = {
  /**
   * Authenticate user credentials
   */
  async login(email: string, password?: string): Promise<{ user: User; token: string }> {
    await new Promise((resolve) => setTimeout(resolve, 500));

    const cleanEmail = email.toLowerCase().trim();

    let user: User;
    if (cleanEmail === 'admin@aurelia.com' || cleanEmail.includes('admin')) {
      user = DEMO_ADMIN_USER;
    } else {
      user = {
        ...DEMO_CUSTOMER_USER,
        email: cleanEmail,
      };
    }

    const token = `mock-jwt-token-${user.role.toLowerCase()}-${Date.now()}`;

    // Persist in localStorage
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));

    return { user, token };
  },

  /**
   * Register new customer account
   */
  async register(data: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    password?: string;
  }): Promise<{ user: User; token: string }> {
    await new Promise((resolve) => setTimeout(resolve, 600));

    const newUser: User = {
      id: `usr-${Date.now()}`,
      firstName: data.firstName,
      lastName: data.lastName,
      name: `${data.firstName} ${data.lastName}`,
      email: data.email.toLowerCase().trim(),
      phone: data.phone || '',
      role: 'CUSTOMER',
      createdAt: new Date().toISOString().split('T')[0],
      addresses: [],
    };

    const token = `mock-jwt-token-customer-${Date.now()}`;

    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));

    return { user: newUser, token };
  },

  /**
   * Log out active session
   */
  async logout(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 200));
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },

  /**
   * Get current stored session user
   */
  getCurrentUser(): { user: User | null; token: string | null } {
    try {
      const token = localStorage.getItem(TOKEN_KEY);
      const userStr = localStorage.getItem(USER_KEY);
      if (token && userStr) {
        return { user: JSON.parse(userStr), token };
      }
    } catch (e) {}
    // Default fallback to DEMO_CUSTOMER_USER for instant interactive testing
    return { user: DEMO_CUSTOMER_USER, token: 'mock-jwt-token-customer-initial' };
  },

  /**
   * Request password reset link
   */
  async forgotPassword(email: string): Promise<{ success: boolean; message: string }> {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return {
      success: true,
      message: "If an account exists with this email, we've sent instructions to reset your password.",
    };
  },

  /**
   * Reset password with token
   */
  async resetPassword(token: string, newPassword?: string): Promise<{ success: boolean }> {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return { success: true };
  },

  /**
   * Update profile information
   */
  async updateProfile(updatedFields: Partial<User>): Promise<User> {
    await new Promise((resolve) => setTimeout(resolve, 400));
    const current = this.getCurrentUser().user || DEMO_CUSTOMER_USER;
    const updatedUser: User = {
      ...current,
      ...updatedFields,
      name: updatedFields.firstName || updatedFields.lastName
        ? `${updatedFields.firstName || current.firstName || ''} ${updatedFields.lastName || current.lastName || ''}`.trim()
        : current.name,
    };

    localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
    return updatedUser;
  },

  /**
   * Add new address
   */
  async addAddress(addressData: Omit<Address, 'id'>): Promise<Address[]> {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const current = this.getCurrentUser().user || DEMO_CUSTOMER_USER;
    const newAddress: Address = {
      ...addressData,
      id: `addr-${Date.now()}`,
    };

    let addresses = current.addresses ? [...current.addresses] : [];
    if (newAddress.isDefault) {
      addresses = addresses.map((a) => ({ ...a, isDefault: false }));
    }
    addresses.push(newAddress);

    this.updateProfile({ addresses });
    return addresses;
  },

  /**
   * Delete address by ID
   */
  async deleteAddress(addressId: string): Promise<Address[]> {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const current = this.getCurrentUser().user || DEMO_CUSTOMER_USER;
    const addresses = (current.addresses || []).filter((a) => a.id !== addressId);
    this.updateProfile({ addresses });
    return addresses;
  },
};
