import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ShoppingBag,
  Heart,
  Shield,
  Truck,
  RefreshCw,
  Star,
  Check,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  ShieldCheck,
  Send,
  Plus,
} from 'lucide-react';
import { productService } from '../services/productService';
import { reviewService, ReviewItem, ReviewBreakdown } from '../services/reviewService';
import { useAuthStore } from '../store/useAuthStore';
import { Product } from '../types';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Rating } from '../components/ui/Rating';
import { ProductCard } from '../components/product/ProductCard';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { useCartStore } from '../store/useCartStore';
import { useWishlistStore } from '../store/useWishlistStore';
import { useRecentlyViewed } from '../hooks/useRecentlyViewed';
import { toast } from '../store/useToastStore';
import { NotFoundPage } from './NotFoundPage';
import { SeoHead } from '../components/seo/SeoHead';

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();

  const { addItem } = useCartStore();
  const { toggleWishlist, isInWishlist } = useWishlistStore();
  const { recentIds, addRecentlyViewed } = useRecentlyViewed();

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [recentlyViewedProducts, setRecentlyViewedProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [sizeError, setSizeError] = useState('');
  const [isZoomOpen, setIsZoomOpen] = useState(false);

  // Accordion state
  const [openAccordions, setOpenAccordions] = useState<{ [key: string]: boolean }>({
    description: true,
    materials: false,
    shipping: false,
    care: false,
  });

  // Reviews State
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [reviewCount, setReviewCount] = useState(0);
  const [averageRating, setAverageRating] = useState(5.0);
  const [breakdown, setBreakdown] = useState<ReviewBreakdown>({ 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 });
  const [reviewSort, setReviewSort] = useState('recent');
  const [filterVerified, setFilterVerified] = useState(false);
  const [reviewsLoading, setReviewsLoading] = useState(false);

  // Review Submission State
  const [isWriteReviewOpen, setIsWriteReviewOpen] = useState(false);
  const [newRating, setNewRating] = useState(5);
  const [newTitle, setNewTitle] = useState('');
  const [newComment, setNewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Fetch Product & Reviews
  useEffect(() => {
    const fetchProductData = async () => {
      if (!id) return;
      setIsLoading(true);
      const data = await productService.getProductBySlug(id);

      if (data) {
        setProduct(data);
        setSelectedImageIndex(0);
        setSelectedSize(data.sizes ? data.sizes[0] : '');
        addRecentlyViewed(data.id);

        // Fetch related products
        const related = await productService.getRelatedProducts(data.id, data.categoryId);
        setRelatedProducts(related);

        // Fetch recently viewed items
        const recent = await productService.getProductsByIds(
          recentIds.filter((recId) => recId !== data.id)
        );
        setRecentlyViewedProducts(recent);

        // Fetch Approved Reviews
        fetchProductReviews(data.id);
      } else {
        setProduct(null);
      }
      setIsLoading(false);
    };

    fetchProductData();
    window.scrollTo(0, 0);
  }, [id]);

  const fetchProductReviews = async (productId: string) => {
    setReviewsLoading(true);
    const res = await reviewService.getPublicProductReviews(productId, {
      sort: reviewSort,
      filterVerified,
    });
    if (res.success && res.data) {
      setReviews(res.data);
      if (res.meta) {
        setReviewCount(res.meta.reviewCount || res.data.length);
        setAverageRating(res.meta.averageRating || 5.0);
        if (res.meta.breakdown) setBreakdown(res.meta.breakdown);
      }
    }
    setReviewsLoading(false);
  };

  useEffect(() => {
    if (product) {
      fetchProductReviews(product.id);
    }
  }, [reviewSort, filterVerified]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;

    if (!isAuthenticated) {
      toast.info('Authentication Required', 'Please log in to submit a product review.');
      navigate('/login');
      return;
    }

    if (!newTitle.trim() || !newComment.trim()) {
      toast.error('Missing fields', 'Review title and comment are required.');
      return;
    }

    setSubmittingReview(true);
    const res = await reviewService.submitReview(product.id, {
      rating: newRating,
      title: newTitle.trim(),
      comment: newComment.trim(),
    });

    if (res.success) {
      toast.success('Review Submitted', res.message || 'Thank you! Your review is pending store moderation.');
      setIsWriteReviewOpen(false);
      setNewTitle('');
      setNewComment('');
      setNewRating(5);
    } else {
      toast.error('Submission failed', res.message);
    }
    setSubmittingReview(false);
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 space-y-8">
        <LoadingSkeleton className="h-6 w-1/3" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <LoadingSkeleton className="aspect-square w-full rounded-sm" />
          <div className="space-y-4">
            <LoadingSkeleton className="h-10 w-3/4" />
            <LoadingSkeleton className="h-6 w-1/4" />
            <LoadingSkeleton className="h-24 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return <NotFoundPage />;
  }

  const isLiked = isInWishlist(product.id);
  const images = product.images.length > 0 ? product.images : [{ id: '1', url: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=800', alt: product.name }];
  const currentImage = images[selectedImageIndex] || images[0];

  const handlePrevImage = () => {
    setSelectedImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNextImage = () => {
    setSelectedImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const toggleAccordion = (key: string) => {
    setOpenAccordions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleAddToCart = () => {
    if (product.sizes && product.sizes.length > 0 && !selectedSize) {
      setSizeError('Please select a size before adding to bag.');
      return;
    }
    setSizeError('');
    addItem(product, quantity, selectedSize);
  };

  const handleBuyNow = () => {
    if (product.sizes && product.sizes.length > 0 && !selectedSize) {
      setSizeError('Please select a size before proceeding.');
      return;
    }
    setSizeError('');
    addItem(product, quantity, selectedSize);
    navigate('/checkout');
  };

  // JSON-LD Structured Data Schema for Search Engines
  const jsonLdSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: images.map((i) => i.url),
    description: product.description || product.shortDescription,
    sku: product.sku,
    brand: {
      '@type': 'Brand',
      name: 'Aurelia Jewels',
    },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: product.price,
      availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      url: window.location.href,
    },
    aggregateRating: product.reviewCount > 0 ? {
      '@type': 'AggregateRating',
      ratingValue: product.rating,
      reviewCount: product.reviewCount,
    } : undefined,
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-16">
      <SeoHead
        title={`${product.name} | Aurelia Jewels`}
        description={product.shortDescription || product.description}
        image={images[0]?.url}
        type="product"
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdSchema) }}
      />

      {/* 1. Functional Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs text-charcoal-500 font-medium">
        <Link to="/" className="hover:text-champagne-600 transition-colors">Home</Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-champagne-600 transition-colors">Shop</Link>
        <span>/</span>
        <Link to={`/shop?category=${product.categorySlug || product.categoryId}`} className="hover:text-champagne-600 transition-colors">
          {product.categoryName}
        </Link>
        <span>/</span>
        <span className="text-charcoal-900 font-semibold truncate">{product.name}</span>
      </nav>

      {/* 2. Main Product Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
        {/* Left Column: Image Gallery */}
        <div className="space-y-4">
          <div className="relative aspect-square rounded-sm overflow-hidden bg-ivory-200 border border-ivory-300 shadow-luxury group">
            <img
              src={currentImage.url}
              alt={currentImage.alt || product.name}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />

            <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5 items-start">
              {product.isNew && <Badge variant="new">New</Badge>}
              {product.isBestseller && <Badge variant="bestseller">Bestseller</Badge>}
              {product.discountPercentage && (
                <Badge variant="discount">-{product.discountPercentage}% OFF</Badge>
              )}
            </div>

            <button
              onClick={() => setIsZoomOpen(true)}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-ivory-50/80 backdrop-blur-md text-charcoal-800 hover:bg-ivory-50 transition-colors shadow-xs"
              title="Zoom image"
            >
              <Maximize2 className="w-4 h-4" />
            </button>

            {images.length > 1 && (
              <>
                <button
                  onClick={handlePrevImage}
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-ivory-50/80 backdrop-blur-md text-charcoal-800 hover:bg-ivory-50 transition-colors"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={handleNextImage}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-ivory-50/80 backdrop-blur-md text-charcoal-800 hover:bg-ivory-50 transition-colors"
                  aria-label="Next image"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {images.map((img, idx) => (
                <button
                  key={img.id || idx}
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`
                    w-20 h-20 rounded-sm overflow-hidden border-2 transition-all flex-shrink-0 bg-ivory-200
                    ${selectedImageIndex === idx ? 'border-champagne-500 scale-95 shadow-xs' : 'border-ivory-300 opacity-70 hover:opacity-100'}
                  `}
                >
                  <img src={img.url} alt={img.alt} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Information & Controls */}
        <div className="space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="space-y-1">
              <span className="text-xs uppercase tracking-[0.25em] text-champagne-600 font-semibold block">
                {product.categoryName} &bull; SKU: {product.sku}
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl font-normal text-charcoal-900">
                {product.name}
              </h1>
            </div>

            <div className="flex items-center gap-4 text-xs">
              <Rating value={averageRating} showCount count={reviewCount} size="md" />
              <span className="text-charcoal-300">|</span>

              {product.stock > 5 ? (
                <span className="text-emerald-700 font-semibold flex items-center gap-1">
                  <Check className="w-4 h-4 text-emerald-600" /> In Stock ({product.stock} units)
                </span>
              ) : product.stock > 0 ? (
                <span className="text-amber-800 font-semibold bg-amber-50 px-2 py-0.5 rounded-xs border border-amber-200">
                  Only {product.stock} pieces left in vault!
                </span>
              ) : (
                <span className="text-rose-600 font-semibold">Out of Stock</span>
              )}
            </div>

            <div className="flex items-baseline gap-3 py-3 border-y border-ivory-300">
              <span className="font-serif text-3xl font-semibold text-charcoal-900">
                ₹{product.price.toLocaleString()}
              </span>
              {product.compareAtPrice && (
                <span className="text-base text-charcoal-400 line-through">
                  ₹{product.compareAtPrice.toLocaleString()}
                </span>
              )}
            </div>

            <p className="text-sm text-charcoal-600 leading-relaxed font-light">
              {product.shortDescription || product.description}
            </p>

            <div className="grid grid-cols-2 gap-4 p-4 rounded-sm bg-ivory-50 border border-ivory-200 text-xs">
              <div>
                <span className="text-charcoal-400 block font-medium">Material</span>
                <span className="text-charcoal-900 font-semibold">{product.material}</span>
              </div>
              {product.weight && (
                <div>
                  <span className="text-charcoal-400 block font-medium">Approx Weight</span>
                  <span className="text-charcoal-900 font-semibold">{product.weight}</span>
                </div>
              )}
            </div>

            {product.sizes && product.sizes.length > 0 && (
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold uppercase tracking-wider text-charcoal-800">
                    Select Size / Length <span className="text-rose-600">*</span>
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((sz) => (
                    <button
                      key={sz}
                      onClick={() => {
                        setSelectedSize(sz);
                        setSizeError('');
                      }}
                      className={`
                        px-4 py-2 text-xs font-semibold rounded-xs border transition-colors
                        ${selectedSize === sz ? 'bg-charcoal-800 text-ivory-50 border-charcoal-800' : 'bg-ivory-100 text-charcoal-800 border-ivory-300 hover:border-champagne-400'}
                      `}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
                {sizeError && (
                  <p className="text-xs text-rose-600 flex items-center gap-1 mt-1 font-medium">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{sizeError}</span>
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="space-y-3 pt-4 border-t border-ivory-300">
            <div className="flex gap-4">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                onClick={handleAddToCart}
                disabled={product.stock <= 0}
              >
                <ShoppingBag className="w-4 h-4 mr-2" />
                <span>{product.stock > 0 ? 'Add to Bag' : 'Sold Out'}</span>
              </Button>

              <button
                onClick={() => toggleWishlist(product)}
                className={`
                  p-3.5 rounded-sm border transition-colors flex items-center justify-center
                  ${isLiked ? 'bg-rose-50 border-rose-200 text-rose-600' : 'bg-ivory-100 border-ivory-300 text-charcoal-700 hover:border-champagne-400'}
                `}
                aria-label="Toggle wishlist"
              >
                <Heart className={`w-5 h-5 ${isLiked ? 'fill-rose-600' : ''}`} />
              </button>
            </div>

            <Button
              variant="gold"
              size="lg"
              fullWidth
              onClick={handleBuyNow}
              disabled={product.stock <= 0}
            >
              <span>Instant Buy Now</span>
            </Button>
          </div>
        </div>
      </div>

      {/* 3. Product Reviews Section with Rating Breakdown & Verified Badges */}
      <div className="border-t border-ivory-300 pt-12 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-ivory-200 pb-6">
          <div>
            <h3 className="font-serif text-3xl font-normal text-charcoal-900">Customer Feedback & Reviews</h3>
            <p className="text-xs text-charcoal-500 mt-1">Authentic reviews from verified Aurelia fine jewelry collectors.</p>
          </div>

          <Button variant="gold" size="md" onClick={() => setIsWriteReviewOpen(true)} className="text-xs self-start md:self-auto">
            <Plus className="w-4 h-4 mr-1.5" />
            <span>Write a Review</span>
          </Button>
        </div>

        {/* Rating Summary Breakdown Box */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 p-6 bg-ivory-50 border border-ivory-200 rounded-sm">
          {/* Average Rating Score */}
          <div className="flex flex-col items-center justify-center text-center space-y-2 border-b md:border-b-0 md:border-r border-ivory-200 pb-6 md:pb-0">
            <span className="font-serif text-5xl font-bold text-charcoal-900">{averageRating.toFixed(1)}</span>
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${i < Math.round(averageRating) ? 'text-amber-400 fill-amber-400' : 'text-stone-300'}`}
                />
              ))}
            </div>
            <span className="text-xs text-charcoal-500 font-medium">Based on {reviewCount} approved reviews</span>
          </div>

          {/* Star Distribution Breakdown Bars */}
          <div className="md:col-span-2 space-y-2">
            {[5, 4, 3, 2, 1].map((stars) => {
              const count = (breakdown as any)[stars] || 0;
              const pct = reviewCount > 0 ? (count / reviewCount) * 100 : 0;
              return (
                <div key={stars} className="flex items-center gap-3 text-xs text-charcoal-700">
                  <span className="w-12 font-semibold text-right">{stars} stars</span>
                  <div className="flex-1 bg-ivory-200 h-2 rounded-full overflow-hidden">
                    <div className="bg-champagne-500 h-full transition-all duration-500" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="w-8 font-mono text-stone-400">{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Filters & Sorting Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-3 border border-ivory-200 rounded-sm text-xs">
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-1.5 cursor-pointer font-medium text-charcoal-800">
              <input
                type="checkbox"
                checked={filterVerified}
                onChange={(e) => setFilterVerified(e.target.checked)}
                className="w-4 h-4 text-champagne-600 rounded-xs"
              />
              <span>Verified Purchases Only</span>
            </label>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-stone-400 font-semibold">Sort by:</span>
            <select
              value={reviewSort}
              onChange={(e) => setReviewSort(e.target.value)}
              className="p-1.5 bg-white border border-ivory-300 rounded-xs text-xs font-semibold focus:outline-none focus:border-champagne-500"
            >
              <option value="recent">Most Recent</option>
              <option value="highest">Highest Rated</option>
              <option value="lowest">Lowest Rated</option>
            </select>
          </div>
        </div>

        {/* Reviews Cards List */}
        {reviewsLoading ? (
          <div className="p-8 text-center text-xs text-stone-400 font-serif">Loading customer feedback...</div>
        ) : reviews.length === 0 ? (
          <div className="p-8 text-center bg-ivory-50 border border-ivory-200 rounded-sm space-y-2">
            <p className="font-serif text-lg text-charcoal-900">No approved reviews yet</p>
            <p className="text-xs text-stone-500">Be the first collector to share your experience with this piece.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {reviews.map((rev) => (
              <div key={rev.id} className="p-6 rounded-sm bg-white border border-ivory-200 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${i < rev.rating ? 'text-amber-400 fill-amber-400' : 'text-stone-200'}`}
                      />
                    ))}
                  </div>
                  {rev.isVerifiedPurchase && (
                    <span className="inline-flex items-center gap-1 text-[9px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-xs uppercase">
                      <ShieldCheck className="w-3 h-3 text-emerald-600" /> Verified Purchase
                    </span>
                  )}
                </div>

                <h4 className="font-serif text-base font-semibold text-charcoal-900">{rev.title}</h4>
                <p className="text-xs text-charcoal-600 font-light leading-relaxed">"{rev.comment}"</p>

                <div className="flex items-center justify-between text-[11px] text-stone-400 pt-2 border-t border-ivory-100">
                  <span className="font-semibold text-charcoal-900">{rev.customerName}</span>
                  <span>{new Date(rev.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Review Submission Modal */}
      {isWriteReviewOpen && (
        <div className="fixed inset-0 z-50 bg-charcoal-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleReviewSubmit} className="bg-white rounded-sm border border-stone-200 shadow-2xl max-w-lg w-full p-6 space-y-4 animate-scale-in">
            <h3 className="font-serif text-xl font-semibold text-charcoal-900 border-b border-stone-100 pb-3">
              Write a Review for {product.name}
            </h3>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-xs font-semibold uppercase text-stone-700 mb-1.5">
                  Rating *
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setNewRating(star)}
                      className="p-1 hover:scale-110 transition-transform"
                    >
                      <Star
                        className={`w-6 h-6 ${star <= newRating ? 'text-amber-400 fill-amber-400' : 'text-stone-300'}`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-stone-600 ml-2">{newRating} Stars</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                  Review Headline / Title *
                </label>
                <Input
                  placeholder="e.g. Exquisite craftsmanship, exceeds expectations!"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                  Review Comment *
                </label>
                <textarea
                  rows={4}
                  placeholder="Share your experience regarding the materials, sparkle, fit, and delivery..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="w-full text-xs p-3 border border-stone-300 rounded-xs focus:outline-none focus:border-champagne-500 leading-relaxed"
                  required
                />
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xs text-[11px] text-amber-800 space-y-0.5">
                <p className="font-bold">Moderation Notice:</p>
                <p>Submitted reviews undergo server-side verified purchase checks and store administration approval before appearing publicly.</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-stone-100">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsWriteReviewOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="gold" size="sm" disabled={submittingReview}>
                <Send className="w-3.5 h-3.5 mr-1" />
                <span>{submittingReview ? 'Submitting...' : 'Submit Review'}</span>
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="border-t border-ivory-300 pt-12 space-y-8">
          <h3 className="font-serif text-2xl sm:text-3xl font-normal text-charcoal-900">You May Also Admire</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}

      {/* Image Lightbox Modal */}
      <Modal isOpen={isZoomOpen} onClose={() => setIsZoomOpen(false)} maxWidth="2xl">
        <div className="aspect-square w-full rounded-sm overflow-hidden bg-ivory-200">
          <img src={currentImage.url} alt={product.name} className="w-full h-full object-contain" />
        </div>
      </Modal>
    </div>
  );
};
