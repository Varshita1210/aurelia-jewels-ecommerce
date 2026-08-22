import React, { useState } from 'react';
import { MapPin, Plus, Trash2, Edit3, CheckCircle2 } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { authService } from '../../services/authService';
import { Address } from '../../types';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';

export const AddressesPage: React.FC = () => {
  const { user, updateUser } = useAuthStore();
  const addresses = user?.addresses || [];

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States',
    isDefault: false,
  });

  const handleOpenAdd = () => {
    setEditingAddressId(null);
    setFormData({
      name: user?.name || '',
      phone: user?.phone || '',
      street: '',
      city: '',
      state: '',
      postalCode: '',
      country: 'United States',
      isDefault: addresses.length === 0,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (addr: Address) => {
    setEditingAddressId(addr.id);
    setFormData({
      name: addr.name,
      phone: addr.phone,
      street: addr.street,
      city: addr.city,
      state: addr.state,
      postalCode: addr.postalCode,
      country: addr.country,
      isDefault: !!addr.isDefault,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (addrId: string) => {
    const updated = await authService.deleteAddress(addrId);
    updateUser({ addresses: updated });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.street || !formData.city) return;

    if (editingAddressId) {
      // Edit existing
      let updatedList = addresses.map((a) => {
        if (a.id === editingAddressId) {
          return { ...a, ...formData };
        }
        return formData.isDefault ? { ...a, isDefault: false } : a;
      });
      updateUser({ addresses: updatedList });
    } else {
      // Add new
      const updatedList = await authService.addAddress(formData);
      updateUser({ addresses: updatedList });
    }

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-ivory-300 pb-4">
        <div>
          <h2 className="font-serif text-3xl font-normal text-charcoal-900">Saved Delivery Addresses</h2>
          <p className="text-xs text-charcoal-500 font-light mt-1">
            Manage primary shipping destinations for 1-click expedited checkout.
          </p>
        </div>
        <Button variant="gold" size="sm" onClick={handleOpenAdd}>
          <Plus className="w-4 h-4 mr-1.5" />
          <span>Add New Address</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {addresses.map((addr) => (
          <div key={addr.id} className="p-6 bg-ivory-50 border border-ivory-300 rounded-sm space-y-4 shadow-xs flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-serif font-semibold text-charcoal-900 text-lg">{addr.name}</span>
                {addr.isDefault && <Badge variant="gold">Default Shipping</Badge>}
              </div>
              <div className="text-xs text-charcoal-700 leading-relaxed space-y-0.5">
                <p>{addr.street}</p>
                <p>{addr.city}, {addr.state} {addr.postalCode}</p>
                <p>{addr.country}</p>
                <p className="text-charcoal-500 pt-1">Phone: {addr.phone}</p>
              </div>
            </div>

            <div className="pt-4 border-t border-ivory-200 flex items-center justify-between text-xs">
              <button
                onClick={() => handleOpenEdit(addr)}
                className="text-champagne-600 font-semibold hover:underline flex items-center gap-1"
              >
                <Edit3 className="w-3.5 h-3.5" /> Edit Address
              </button>

              <button
                onClick={() => handleDelete(addr.id)}
                className="text-rose-600 font-semibold hover:underline flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Address Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingAddressId ? 'Edit Address' : 'Add New Address'} maxWidth="lg">
        <form onSubmit={handleSave} className="space-y-4 pt-2">
          <Input
            label="Full Recipient Name *"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />

          <Input
            label="Phone Number *"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            required
          />

          <Input
            label="Street Address / Suite / Apt *"
            value={formData.street}
            onChange={(e) => setFormData({ ...formData, street: e.target.value })}
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="City *"
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              required
            />
            <Input
              label="State / Province *"
              value={formData.state}
              onChange={(e) => setFormData({ ...formData, state: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Postal Code *"
              value={formData.postalCode}
              onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
              required
            />
            <Input
              label="Country *"
              value={formData.country}
              onChange={(e) => setFormData({ ...formData, country: e.target.value })}
              required
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-charcoal-700 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={formData.isDefault}
              onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
              className="rounded-xs border-ivory-400 text-champagne-600 focus:ring-champagne-400"
            />
            <span>Set as default primary shipping address</span>
          </label>

          <div className="pt-4 border-t border-ivory-300 flex justify-end gap-3">
            <Button type="button" variant="secondary" size="md" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="gold" size="md">
              Save Address
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
