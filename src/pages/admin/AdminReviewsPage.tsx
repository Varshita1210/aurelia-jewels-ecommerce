import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  MessageSquare,
  Search,
  Star,
  CheckCircle2,
  XCircle,
  Trash2,
  RefreshCw,
  ShieldCheck,
  Eye,
  Filter,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { reviewService, AdminReviewItem } from '../../services/reviewService';
import { toast } from '../../store/useToastStore';

export const AdminReviewsPage: React.FC = () => {
  const [reviews, setReviews] = useState<AdminReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Detail Modal State
  const [selectedReview, setSelectedReview] = useState<AdminReviewItem | null>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState<AdminReviewItem | null>(null);

  const fetchReviews = async () => {
    setLoading(true);
    const res = await reviewService.getAdminReviews({ search, status: statusFilter });
    if (res.success && res.data) {
      setReviews(res.data);
    } else {
      toast.error('Failed to load reviews', res.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchReviews();
  }, [search, statusFilter]);

  const handleModerate = async (id: string, newStatus: 'APPROVED' | 'REJECTED') => {
    const res = await reviewService.moderateReview(id, newStatus);
    if (res.success) {
      toast.success(`Review ${newStatus.toLowerCase()} successfully`);
      fetchReviews();
      if (selectedReview?.id === id) {
        setSelectedReview(null);
      }
    } else {
      toast.error('Moderation failed', res.message);
    }
  };

  const handleDeleteSubmit = async () => {
    if (!deleteConfirmation) return;
    const res = await reviewService.deleteReview(deleteConfirmation.id);
    if (res.success) {
      toast.warning('Review Deleted', 'Review has been removed.');
      setDeleteConfirmation(null);
      fetchReviews();
    } else {
      toast.error('Deletion failed', res.message);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-charcoal-900 flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-champagne-700" />
            Product Reviews & Moderation
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Moderate customer product feedback, verify authentic purchase order badges, and control public ratings.
          </p>
        </div>
        <button
          onClick={fetchReviews}
          className="p-2 text-stone-600 hover:text-charcoal-900 bg-white border border-stone-200 rounded-sm transition-colors flex items-center gap-1.5 text-xs font-semibold"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Reviews</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-sm border border-stone-200 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 absolute left-3 top-3 text-stone-400" />
            <input
              type="text"
              placeholder="Search by Product Name, Customer, Title, or Comment..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs pl-9 pr-3 py-2 border border-stone-300 rounded-xs focus:outline-none focus:border-champagne-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs p-2 bg-white border border-stone-300 rounded-xs focus:outline-none focus:border-champagne-500 font-medium"
          >
            <option value="all">All Statuses (Pending, Approved, Rejected)</option>
            <option value="PENDING">Pending Approval</option>
            <option value="APPROVED">Approved Public</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
      </div>

      {/* Main Review Table */}
      <div className="bg-white rounded-sm border border-stone-200 overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-12 text-center text-xs text-stone-500 flex items-center justify-center gap-2">
            <RefreshCw className="w-4 h-4 animate-spin text-champagne-700" />
            Loading reviews from database...
          </div>
        ) : reviews.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <p className="font-serif text-lg text-charcoal-900">No reviews found</p>
            <p className="text-xs text-stone-500">No customer reviews match your search or status selection.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-stone-700">
              <thead className="bg-stone-50 uppercase text-[10px] tracking-wider text-stone-500 font-semibold border-b border-stone-200">
                <tr>
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Rating & Review</th>
                  <th className="py-3 px-4">Verification</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 font-medium">
                {reviews.map((r) => (
                  <tr key={r.id} className="hover:bg-stone-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        {r.product?.images?.[0]?.url ? (
                          <img src={r.product.images[0].url} alt="" className="w-9 h-9 rounded-xs object-cover border border-stone-200" />
                        ) : (
                          <div className="w-9 h-9 rounded-xs bg-stone-100 border border-stone-200 flex items-center justify-center font-bold text-stone-400">
                            P
                          </div>
                        )}
                        <div>
                          <p className="font-serif font-semibold text-charcoal-900 text-xs">{r.product?.name}</p>
                          <p className="text-[10px] text-stone-400 font-mono">ID: {r.product?.id.slice(0, 8)}</p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-charcoal-900">{r.user ? `${r.user.firstName} ${r.user.lastName}` : 'Anonymous'}</p>
                      <p className="text-[10px] text-stone-400">{r.user?.email}</p>
                    </td>

                    <td className="py-3.5 px-4 space-y-1">
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3 h-3 ${i < r.rating ? 'text-amber-400 fill-amber-400' : 'text-stone-300'}`}
                          />
                        ))}
                        <span className="text-[10px] font-bold text-stone-600 ml-1">{r.rating}.0</span>
                      </div>
                      <p className="font-semibold text-charcoal-900 text-xs">{r.title}</p>
                      <p className="text-stone-500 text-[11px] line-clamp-1 max-w-xs">{r.comment}</p>
                    </td>

                    <td className="py-3.5 px-4">
                      {r.isVerifiedPurchase ? (
                        <span className="inline-flex items-center gap-1 text-emerald-800 bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded-xs text-[9px] font-bold uppercase">
                          <ShieldCheck className="w-3 h-3" /> Verified Purchase
                        </span>
                      ) : (
                        <span className="text-[10px] text-stone-400 italic">Unverified</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded-xs uppercase ${
                        r.status === 'APPROVED'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : r.status === 'REJECTED'
                          ? 'bg-rose-100 text-rose-800 border border-rose-200'
                          : 'bg-amber-100 text-amber-800 border border-amber-200'
                      }`}>
                        {r.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right space-x-1">
                      <button
                        onClick={() => setSelectedReview(r)}
                        className="p-1.5 text-stone-600 hover:text-charcoal-900 bg-stone-100 hover:bg-stone-200 rounded-xs font-semibold"
                        title="View Full Detail"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>

                      {r.status !== 'APPROVED' && (
                        <button
                          onClick={() => handleModerate(r.id, 'APPROVED')}
                          className="p-1.5 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xs font-semibold"
                          title="Approve Review"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {r.status !== 'REJECTED' && (
                        <button
                          onClick={() => handleModerate(r.id, 'REJECTED')}
                          className="p-1.5 text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-xs font-semibold"
                          title="Reject Review"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                        </button>
                      )}

                      <button
                        onClick={() => setDeleteConfirmation(r)}
                        className="p-1.5 text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xs font-semibold"
                        title="Delete Review"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Review Detail Modal */}
      {selectedReview && (
        <div className="fixed inset-0 z-50 bg-charcoal-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-sm border border-stone-200 shadow-2xl max-w-lg w-full p-6 space-y-4 animate-scale-in">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="font-serif text-lg font-semibold text-charcoal-900">
                Customer Review Details
              </h3>
              <span className={`px-2 py-0.5 text-[10px] font-bold rounded-xs uppercase ${
                selectedReview.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
              }`}>
                {selectedReview.status}
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <p className="text-[10px] uppercase text-stone-400 font-bold">Product:</p>
                <p className="font-serif text-sm font-semibold text-charcoal-900">{selectedReview.product?.name}</p>
              </div>

              <div>
                <p className="text-[10px] uppercase text-stone-400 font-bold">Customer:</p>
                <p className="font-semibold text-charcoal-900">{selectedReview.user?.firstName} {selectedReview.user?.lastName} ({selectedReview.user?.email})</p>
                {selectedReview.isVerifiedPurchase && (
                  <p className="text-[10px] text-emerald-700 font-bold flex items-center gap-1 mt-0.5">
                    <ShieldCheck className="w-3 h-3" /> Server-Verified Purchase Order
                  </p>
                )}
              </div>

              <div>
                <p className="text-[10px] uppercase text-stone-400 font-bold">Rating:</p>
                <div className="flex items-center gap-1 mt-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${i < selectedReview.rating ? 'text-amber-400 fill-amber-400' : 'text-stone-300'}`}
                    />
                  ))}
                  <span className="font-bold ml-1">{selectedReview.rating} out of 5 stars</span>
                </div>
              </div>

              <div>
                <p className="text-[10px] uppercase text-stone-400 font-bold">Review Title:</p>
                <p className="font-bold text-charcoal-900 text-sm">{selectedReview.title}</p>
              </div>

              <div>
                <p className="text-[10px] uppercase text-stone-400 font-bold">Comment:</p>
                <div className="p-3 bg-stone-50 border border-stone-200 rounded-xs italic text-stone-700 leading-relaxed">
                  "{selectedReview.comment}"
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-stone-100">
              <Button variant="outline" size="sm" onClick={() => setSelectedReview(null)}>
                Close
              </Button>
              <div className="flex items-center gap-2">
                {selectedReview.status !== 'APPROVED' && (
                  <Button variant="gold" size="sm" onClick={() => handleModerate(selectedReview.id, 'APPROVED')}>
                    Approve & Publish
                  </Button>
                )}
                {selectedReview.status !== 'REJECTED' && (
                  <Button variant="secondary" size="sm" onClick={() => handleModerate(selectedReview.id, 'REJECTED')}>
                    Reject
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmation && (
        <div className="fixed inset-0 z-50 bg-charcoal-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-sm border border-stone-200 shadow-2xl max-w-md w-full p-6 space-y-4 animate-scale-in">
            <h3 className="font-serif text-lg font-semibold text-rose-600 border-b border-stone-100 pb-2">
              Delete Product Review?
            </h3>

            <p className="text-xs text-stone-600 leading-relaxed">
              Are you sure you want to permanently delete the review <strong>"{deleteConfirmation.title}"</strong> for <em>{deleteConfirmation.product?.name}</em>?
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button variant="outline" size="sm" onClick={() => setDeleteConfirmation(null)}>
                Cancel
              </Button>
              <Button variant="gold" size="sm" onClick={handleDeleteSubmit} className="bg-rose-600 text-white hover:bg-rose-700 border-rose-700">
                Confirm Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
