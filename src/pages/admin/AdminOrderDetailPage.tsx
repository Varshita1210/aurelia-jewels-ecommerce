import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ShoppingBag,
  User,
  Truck,
  CreditCard,
  Clock,
  MessageSquare,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  XCircle,
  Plus,
  RotateCcw,
  ExternalLink,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { adminOrderService } from '../../services/adminOrderService';
import { toast } from '../../store/useToastStore';

export const AdminOrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [order, setOrder] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  // Status Change Modal State
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [statusNote, setStatusNote] = useState('');
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Note State
  const [newNote, setNewNote] = useState('');
  const [addingNote, setAddingNote] = useState(false);

  // Refund Modal State
  const [isRefundModalOpen, setIsRefundModalOpen] = useState(false);
  const [refundReason, setRefundReason] = useState('Customer requested return/refund');
  const [refunding, setRefunding] = useState(false);

  // Cancel Modal State
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('Customer requested order cancellation');
  const [cancelling, setCancelling] = useState(false);

  const fetchOrder = async () => {
    if (!id) return;
    setLoading(true);
    const res = await adminOrderService.getOrderById(id);
    if (res.success && res.data) {
      setOrder(res.data);
      setSelectedStatus(res.data.orderStatus);
    } else {
      toast.error('Order not found', res.message);
      navigate('/admin/orders');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const handleStatusChangeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !selectedStatus) return;

    setUpdatingStatus(true);
    const res = await adminOrderService.updateOrderStatus(id, selectedStatus, statusNote);
    if (res.success) {
      toast.success(`Order status updated to ${selectedStatus}`);
      setIsStatusModalOpen(false);
      setStatusNote('');
      fetchOrder();
    } else {
      toast.error('Status transition failed', res.message);
    }
    setUpdatingStatus(false);
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !newNote.trim()) return;

    setAddingNote(true);
    const res = await adminOrderService.addOrderNote(id, newNote);
    if (res.success) {
      toast.success('Admin note added');
      setNewNote('');
      fetchOrder();
    } else {
      toast.error('Failed to add note', res.message);
    }
    setAddingNote(false);
  };

  const handleRefundSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;

    setRefunding(true);
    const res = await adminOrderService.refundOrder(id, refundReason);
    if (res.success) {
      toast.success('Order Refund Recorded', `Refund of ₹${order?.total} registered.`);
      setIsRefundModalOpen(false);
      fetchOrder();
    } else {
      toast.error('Refund failed', res.message);
    }
    setRefunding(false);
  };

  const handleCancelSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;

    setCancelling(true);
    const res = await adminOrderService.cancelOrder(id, cancelReason);
    if (res.success) {
      toast.warning('Order Cancelled', 'Order status marked as Cancelled and product stock restored to inventory.');
      setIsCancelModalOpen(false);
      fetchOrder();
    } else {
      toast.error('Cancellation failed', res.message);
    }
    setCancelling(false);
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-xs text-stone-500 font-serif">
        Loading order details...
      </div>
    );
  }

  if (!order) return null;

  const addr = order.shippingAddressSnapshot || {};
  const delivery = order.deliveryMethod || {};
  const timelineSteps = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered'];
  const isCancelled = order.orderStatus === 'Cancelled';
  const currentStepIdx = timelineSteps.indexOf(order.orderStatus);

  return (
    <div className="space-y-8 animate-fade-in pb-16 max-w-6xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/orders"
            className="p-2 bg-white border border-stone-200 rounded-sm text-stone-600 hover:text-charcoal-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-charcoal-900 font-mono">
                {order.orderNumber}
              </h1>
              <Badge variant={order.orderStatus === 'Delivered' ? 'stock' : isCancelled ? 'outOfStock' : 'bestseller'}>
                {order.orderStatus}
              </Badge>
              <span className={`px-2 py-0.5 text-[10px] font-bold rounded-xs uppercase ${
                order.paymentStatus === 'PAID' ? 'bg-emerald-100 text-emerald-800' : order.paymentStatus === 'REFUNDED' ? 'bg-purple-100 text-purple-800' : 'bg-amber-100 text-amber-800'
              }`}>
                {order.paymentStatus}
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-1">
              Placed on {new Date(order.createdAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          {!isCancelled && order.orderStatus !== 'Delivered' && (
            <Button variant="gold" size="sm" onClick={() => setIsStatusModalOpen(true)}>
              Update Status
            </Button>
          )}

          {order.paymentStatus !== 'REFUNDED' && (
            <Button variant="secondary" size="sm" onClick={() => setIsRefundModalOpen(true)}>
              <RotateCcw className="w-3.5 h-3.5 mr-1" /> Process Refund
            </Button>
          )}

          {!isCancelled && order.orderStatus !== 'Delivered' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsCancelModalOpen(true)}
              className="text-rose-600 border-rose-300 hover:bg-rose-50"
            >
              <XCircle className="w-3.5 h-3.5 mr-1" /> Cancel Order
            </Button>
          )}
        </div>
      </div>

      {/* Visual Order Timeline Tracker */}
      <div className="bg-white p-6 rounded-sm border border-stone-200 shadow-xs space-y-4">
        <h3 className="font-serif text-lg font-semibold text-charcoal-900 border-b border-stone-100 pb-2">
          Order Status Progression
        </h3>

        {isCancelled ? (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-sm text-rose-800 flex items-center gap-3">
            <XCircle className="w-6 h-6 flex-shrink-0" />
            <div>
              <p className="font-bold text-sm">Order Cancelled</p>
              <p className="text-xs mt-0.5">This order was cancelled. Items have been returned to active catalog inventory.</p>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between relative pt-2 pb-4 px-2">
            {timelineSteps.map((step, idx) => {
              const isPassed = currentStepIdx >= idx;
              const isCurrent = currentStepIdx === idx;
              return (
                <div key={step} className="flex flex-col items-center relative z-10">
                  <div
                    className={`
                      w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-colors shadow-xs
                      ${isPassed ? 'bg-champagne-400 text-charcoal-900' : 'bg-stone-200 text-stone-500'}
                      ${isCurrent ? 'ring-4 ring-champagne-300/40 font-serif font-extrabold' : ''}
                    `}
                  >
                    {isPassed ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                  </div>
                  <span className={`text-xs mt-2 font-medium ${isCurrent ? 'font-bold text-charcoal-900' : 'text-stone-500'}`}>
                    {step}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Columns: Items & Financial Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Items Table */}
          <div className="bg-white p-6 rounded-sm border border-stone-200 shadow-xs space-y-4">
            <h3 className="font-serif text-lg font-semibold text-charcoal-900 border-b border-stone-100 pb-2 flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-champagne-700" />
              Purchased Items ({order.items.length})
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-stone-700">
                <thead className="bg-stone-50 uppercase text-[10px] tracking-wider text-stone-500 font-semibold border-b border-stone-200">
                  <tr>
                    <th className="py-3 px-3">Product</th>
                    <th className="py-3 px-3">SKU</th>
                    <th className="py-3 px-3">Unit Price</th>
                    <th className="py-3 px-3">Qty</th>
                    <th className="py-3 px-3 text-right">Line Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 font-medium">
                  {order.items.map((item: any) => (
                    <tr key={item.id}>
                      <td className="py-3.5 px-3 flex items-center gap-3">
                        {item.productImage || item.product?.images?.[0]?.url ? (
                          <img
                            src={item.productImage || item.product?.images?.[0]?.url}
                            alt=""
                            className="w-10 h-10 rounded-xs object-cover border border-stone-200"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-xs bg-stone-100 border border-stone-200 flex items-center justify-center font-bold text-stone-400">
                            P
                          </div>
                        )}
                        <div>
                          <p className="font-serif font-semibold text-charcoal-900 text-sm">{item.productName}</p>
                          {item.variantSnapshot && (
                            <p className="text-[10px] text-stone-400">
                              Variant: {JSON.stringify(item.variantSnapshot)}
                            </p>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-3 font-mono text-stone-500">{item.sku || item.product?.sku || 'N/A'}</td>

                      <td className="py-3.5 px-3">₹{item.unitPrice.toLocaleString()}</td>

                      <td className="py-3.5 px-3 font-bold font-mono">{item.quantity}</td>

                      <td className="py-3.5 px-3 text-right font-serif font-bold text-charcoal-900">
                        ₹{item.totalPrice.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Financial Summary Box */}
            <div className="bg-stone-50 p-4 rounded-sm border border-stone-200 max-w-xs ml-auto space-y-2 text-xs">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal:</span>
                <span>₹{order.subtotal.toLocaleString()}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount:</span>
                  <span>-₹{order.discount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-stone-600">
                <span>Shipping Fee:</span>
                <span>{order.shipping === 0 ? 'Free' : `₹${order.shipping}`}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Tax:</span>
                <span>₹{order.tax.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-base font-serif font-bold text-charcoal-900 border-t border-stone-300 pt-2">
                <span>Grand Total:</span>
                <span>₹{order.total.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Order Status History Log */}
          <div className="bg-white p-6 rounded-sm border border-stone-200 shadow-xs space-y-4">
            <h3 className="font-serif text-lg font-semibold text-charcoal-900 border-b border-stone-100 pb-2 flex items-center gap-2">
              <Clock className="w-5 h-5 text-champagne-700" />
              Order Audit & Status History
            </h3>

            {(!order.statusHistory || order.statusHistory.length === 0) ? (
              <p className="text-xs text-stone-500 italic py-2">No historical status updates recorded yet.</p>
            ) : (
              <div className="space-y-3 divide-y divide-stone-100">
                {order.statusHistory.map((h: any) => (
                  <div key={h.id} className="pt-3 first:pt-0 text-xs flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-charcoal-900">
                        Changed to <span className="text-champagne-800 font-bold">{h.newStatus}</span> (from {h.previousStatus})
                      </p>
                      {h.note && <p className="text-stone-500 mt-0.5">{h.note}</p>}
                      <p className="text-[10px] text-stone-400 mt-1">Updated by: {h.changedBy}</p>
                    </div>
                    <span className="text-[10px] font-mono text-stone-400">
                      {new Date(h.createdAt).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Column: Customer Profile, Shipping, Payments, Admin Notes */}
        <div className="space-y-6">
          {/* Customer Card */}
          <div className="bg-white p-6 rounded-sm border border-stone-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-stone-100 pb-2">
              <h3 className="font-serif text-lg font-semibold text-charcoal-900 flex items-center gap-2">
                <User className="w-5 h-5 text-champagne-700" />
                Customer
              </h3>
              {order.customer.isRegistered ? (
                <span className="text-[9px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-xs font-bold uppercase">
                  Registered Account
                </span>
              ) : (
                <span className="text-[9px] bg-stone-100 text-stone-600 px-2 py-0.5 rounded-xs font-mono uppercase">
                  Guest Buyer
                </span>
              )}
            </div>

            <div className="text-xs space-y-1">
              <p className="font-bold text-charcoal-900 text-sm">{order.customer.name}</p>
              <p className="text-stone-600">{order.customer.email}</p>
              <p className="text-stone-600">{order.customer.phone}</p>
            </div>

            {order.customer.isRegistered && (
              <Link to={`/admin/customers/${order.customer.id}`}>
                <Button variant="outline" size="sm" fullWidth className="mt-2 text-xs">
                  <ExternalLink className="w-3.5 h-3.5 mr-1" /> View Customer Profile
                </Button>
              </Link>
            )}
          </div>

          {/* Shipping & Delivery Address Card */}
          <div className="bg-white p-6 rounded-sm border border-stone-200 shadow-xs space-y-3">
            <h3 className="font-serif text-lg font-semibold text-charcoal-900 border-b border-stone-100 pb-2 flex items-center gap-2">
              <Truck className="w-5 h-5 text-champagne-700" />
              Shipping Address
            </h3>

            <div className="text-xs text-stone-600 leading-relaxed space-y-1">
              <p className="font-semibold text-charcoal-900">{addr.fullName || order.customer.name}</p>
              <p>{addr.addressLine1 || addr.street}</p>
              {addr.addressLine2 && <p>{addr.addressLine2}</p>}
              <p>{addr.city}, {addr.state} {addr.postalCode}</p>
              <p className="font-bold text-stone-700">{addr.country || 'United States'}</p>
              <p className="text-stone-500 font-mono pt-1">Phone: {addr.phone || order.phone}</p>
            </div>

            <div className="pt-2 border-t border-stone-100 text-xs">
              <p className="text-stone-500 font-semibold uppercase text-[10px]">Delivery Method:</p>
              <p className="font-semibold text-charcoal-900">{delivery.name || 'Standard Express Shipping'}</p>
            </div>
          </div>

          {/* Payment Information Card */}
          <div className="bg-white p-6 rounded-sm border border-stone-200 shadow-xs space-y-3">
            <h3 className="font-serif text-lg font-semibold text-charcoal-900 border-b border-stone-100 pb-2 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-champagne-700" />
              Payment Information
            </h3>

            <div className="text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-stone-500">Method:</span>
                <span className="font-semibold text-charcoal-900">{order.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Payment Status:</span>
                <span className="font-bold text-emerald-700">{order.paymentStatus}</span>
              </div>
              {order.payments && order.payments.length > 0 && (
                <>
                  <div className="flex justify-between">
                    <span className="text-stone-500">Provider:</span>
                    <span className="font-mono text-stone-700">{order.payments[0].provider || 'Razorpay'}</span>
                  </div>
                  {order.payments[0].providerOrderId && (
                    <div className="flex justify-between">
                      <span className="text-stone-500">Razorpay Order ID:</span>
                      <span className="font-mono text-[10px] text-stone-700 font-semibold">{order.payments[0].providerOrderId}</span>
                    </div>
                  )}
                  {order.payments[0].providerPaymentId && (
                    <div className="flex justify-between">
                      <span className="text-stone-500">Payment ID:</span>
                      <span className="font-mono text-[10px] text-emerald-800 font-bold">{order.payments[0].providerPaymentId}</span>
                    </div>
                  )}
                </>
              )}
              <div className="flex justify-between">
                <span className="text-stone-500">Total Amount:</span>
                <span className="font-serif font-bold text-charcoal-900">₹{order.total.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Internal Admin Notes Drawer */}
          <div className="bg-white p-6 rounded-sm border border-stone-200 shadow-xs space-y-4">
            <h3 className="font-serif text-lg font-semibold text-charcoal-900 border-b border-stone-100 pb-2 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-champagne-700" />
              Internal Admin Notes
            </h3>

            <p className="text-[10px] text-stone-400">Notes are private to store admins and never exposed to customers.</p>

            <form onSubmit={handleAddNote} className="space-y-2">
              <textarea
                rows={2}
                placeholder="Add staff note (e.g. Customer requested delivery after 6 PM)..."
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                className="w-full text-xs p-2 border border-stone-300 rounded-xs focus:outline-none focus:border-champagne-500"
              />
              <Button type="submit" variant="secondary" size="sm" fullWidth disabled={addingNote}>
                <Plus className="w-3.5 h-3.5 mr-1" /> Add Internal Note
              </Button>
            </form>

            {(!order.notes || order.notes.length === 0) ? (
              <p className="text-xs text-stone-500 italic py-1">No internal notes added.</p>
            ) : (
              <div className="space-y-2 pt-2 divide-y divide-stone-100">
                {order.notes.map((n: any) => (
                  <div key={n.id} className="pt-2 first:pt-0 text-xs bg-stone-50 p-2.5 rounded-xs border border-stone-200">
                    <p className="text-charcoal-900 font-medium">{n.note}</p>
                    <p className="text-[9px] text-stone-400 mt-1">
                      By {n.adminName || 'Admin'} • {new Date(n.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Status Update Confirmation Modal */}
      {isStatusModalOpen && (
        <div className="fixed inset-0 z-50 bg-charcoal-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleStatusChangeSubmit} className="bg-white rounded-sm border border-stone-200 shadow-2xl max-w-md w-full p-6 space-y-4 animate-scale-in">
            <h3 className="font-serif text-xl font-semibold text-charcoal-900 border-b border-stone-100 pb-3">
              Update Order Status
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                  New Status Progression
                </label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full text-xs p-2.5 bg-white border border-stone-300 rounded-xs focus:outline-none focus:border-champagne-500 font-semibold"
                >
                  <option value="Pending">Pending</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Processing">Processing</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                  Audit Note / Reason
                </label>
                <Input
                  placeholder="e.g. Package handed over to FedEx tracking #..."
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-stone-100">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsStatusModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="gold" size="sm" disabled={updatingStatus}>
                {updatingStatus ? 'Updating...' : 'Confirm Status Change'}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Refund Simulation Modal */}
      {isRefundModalOpen && (
        <div className="fixed inset-0 z-50 bg-charcoal-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleRefundSubmit} className="bg-white rounded-sm border border-stone-200 shadow-2xl max-w-md w-full p-6 space-y-4 animate-scale-in">
            <div className="flex items-center gap-2 text-purple-700 border-b border-stone-100 pb-3">
              <RotateCcw className="w-5 h-5" />
              <h3 className="font-serif text-lg font-semibold text-charcoal-900">
                Process Refund (₹{order.total.toLocaleString()})
              </h3>
            </div>

            <p className="text-xs text-stone-600">
              This action will mark order <strong className="font-mono">{order.orderNumber}</strong> as <strong>REFUNDED</strong> and create an audit log.
            </p>

            <div>
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                Refund Reason
              </label>
              <Input
                placeholder="Reason for return..."
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                required
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsRefundModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="gold" size="sm" disabled={refunding}>
                {refunding ? 'Processing...' : 'Confirm Refund'}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Cancel Order Modal */}
      {isCancelModalOpen && (
        <div className="fixed inset-0 z-50 bg-charcoal-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleCancelSubmit} className="bg-white rounded-sm border border-stone-200 shadow-2xl max-w-md w-full p-6 space-y-4 animate-scale-in">
            <div className="flex items-center gap-2 text-rose-600 border-b border-stone-100 pb-3">
              <AlertTriangle className="w-5 h-5" />
              <h3 className="font-serif text-lg font-semibold text-charcoal-900">
                Cancel Order {order.orderNumber}?
              </h3>
            </div>

            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xs text-[11px] text-amber-800 space-y-1">
              <p className="font-bold">Inventory Restoration:</p>
              <p>
                Cancelling this order will automatically restore stock for all {order.items.length} items back to catalog inventory without creating negative stock.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                Cancellation Reason
              </label>
              <Input
                placeholder="e.g. Customer requested cancellation..."
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                required
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsCancelModalOpen(false)}>
                Keep Order
              </Button>
              <Button
                type="submit"
                variant="secondary"
                size="sm"
                disabled={cancelling}
                className="bg-rose-600 text-white hover:bg-rose-700 border-rose-700"
              >
                {cancelling ? 'Cancelling...' : 'Confirm Cancellation'}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
