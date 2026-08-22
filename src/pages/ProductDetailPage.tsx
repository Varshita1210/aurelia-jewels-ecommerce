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
  Award
} from 'lucide-react';
import { productService } from '../services/productService';
import { Product } from '../types';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Rating } from '../components/ui/Rating';
import { ProductCard } from '../components/product/ProductCard';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { Modal } from '../components/ui/Modal';
import { useCartStore } from '../store/useCartStore';
import { useWishlistStore } from '../store/useWishlistStore';
import { useRecentlyViewed } from '../hooks/useRecentlyViewed';
import { MOCK_REVIEWS } from '../data/mockData';
import { NotFoundPage } from './NotFoundPage';

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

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

  // Fetch Product by Slug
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

        // Fetch recently viewed items (excluding current)
        const recent = await productService.getProductsByIds(
          recentIds.filter((recId) => recId !== data.id)
        );
        setRecentlyViewedProducts(recent);
      } else {
        setProduct(null);
      }
      setIsLoading(false);
    };

    fetchProductData();
    window.scrollTo(0, 0);
  }, [id]);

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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-16">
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

      {/* 2. Main Product Hero (Gallery + Info Panel) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
        {/* Left Column: Image Gallery */}
        <div className="space-y-4">
          <div className="relative aspect-square rounded-sm overflow-hidden bg-ivory-200 border border-ivory-300 shadow-luxury group">
            <img
              src={currentImage.url}
              alt={currentImage.alt || product.name}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />

            {/* Badges Overlay */}
            <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5 items-start">
              {product.isNew && <Badge variant="new">New</Badge>}
              {product.isBestseller && <Badge variant="bestseller">Bestseller</Badge>}
              {product.discountPercentage && (
                <Badge variant="discount">-{product.discountPercentage}% OFF</Badge>
              )}
            </div>

            {/* Lightbox Zoom Trigger */}
            <button
              onClick={() => setIsZoomOpen(true)}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-ivory-50/80 backdrop-blur-md text-charcoal-800 hover:bg-ivory-50 transition-colors shadow-xs"
              title="Zoom image"
            >
              <Maximize2 className="w-4 h-4" />
            </button>

            {/* Prev / Next Image Arrows */}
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

          {/* Thumbnails Strip */}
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

            {/* Rating & Stock Status */}
            <div className="flex items-center gap-4 text-xs">
              <Rating value={product.rating} showCount count={product.reviewCount} size="md" />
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

            {/* Price Display */}
            <div className="flex items-baseline gap-3 py-3 border-y border-ivory-300">
              <span className="font-serif text-3xl font-semibold text-charcoal-900">
                ${product.price.toLocaleString()}
              </span>
              {product.compareAtPrice && (
                <span className="text-base text-charcoal-400 line-through">
                  ${product.compareAtPrice.toLocaleString()}
                </span>
              )}
            </div>

            {/* Short Description */}
            <p className="text-sm text-charcoal-600 leading-relaxed font-light">
              {product.shortDescription || product.description}
            </p>

            {/* Material Tag & Weight */}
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

            {/* Size Variant Support */}
            {product.sizes && product.sizes.length > 0 && (
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold uppercase tracking-wider text-charcoal-800">
                    Select Size / Length <span className="text-rose-600">*</span>
                  </span>
                  <a href="#sizing" className="text-champagne-600 hover:underline">Size Guide</a>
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

          {/* Action Buttons */}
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

          {/* Value Highlights */}
          <div className="grid grid-cols-3 gap-4 pt-4 text-center border-t border-ivory-200 text-[11px] text-charcoal-600">
            <div className="flex flex-col items-center gap-1">
              <Truck className="w-4 h-4 text-champagne-600" />
              <span>Insured Delivery</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Shield className="w-4 h-4 text-champagne-600" />
              <span>Lifetime Warranty</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <RefreshCw className="w-4 h-4 text-champagne-600" />
              <span>30-Day Returns</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Product Information Accordions */}
      <div className="border-t border-ivory-300 pt-8 max-w-4xl space-y-4">
        <h3 className="font-serif text-2xl font-normal text-charcoal-900 mb-6">
          Product Details & Concierge Care
        </h3>

        {/* Description Accordion */}
        <div className="border border-ivory-300 rounded-sm bg-ivory-50 overflow-hidden">
          <button
            onClick={() => toggleAccordion('description')}
            className="w-full p-4 text-left font-serif text-lg font-medium text-charcoal-900 flex justify-between items-center hover:bg-ivory-100 transition-colors"
          >
            <span>Detailed Craftsmanship Description</span>
            {openAccordions.description ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
          {openAccordions.description && (
            <div className="p-4 border-t border-ivory-200 text-xs text-charcoal-600 font-light leading-relaxed space-y-2">
              <p>{product.description}</p>
              <p>SKU: <strong>{product.sku}</strong> &bull; Weight: <strong>{product.weight || 'Standard Gold Weight'}</strong></p>
            </div>
          )}
        </div>

        {/* Shipping & Delivery Accordion */}
        <div className="border border-ivory-300 rounded-sm bg-ivory-50 overflow-hidden">
          <button
            onClick={() => toggleAccordion('shipping')}
            className="w-full p-4 text-left font-serif text-lg font-medium text-charcoal-900 flex justify-between items-center hover:bg-ivory-100 transition-colors"
          >
            <span>Insured Shipping & 30-Day Returns</span>
            {openAccordions.shipping ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
          {openAccordions.shipping && (
            <div className="p-4 border-t border-ivory-200 text-xs text-charcoal-600 font-light leading-relaxed space-y-2">
              <p>Every shipment is packaged in an anti-tarnish signature velvet box, enclosed in discreet outer packaging, and fully insured in transit.</p>
              <p>We offer 30-day hassle-free returns and complimentary ring resizing.</p>
            </div>
          )}
        </div>

        {/* Jewelry Care Guide Accordion */}
        <div className="border border-ivory-300 rounded-sm bg-ivory-50 overflow-hidden">
          <button
            onClick={() => toggleAccordion('care')}
            className="w-full p-4 text-left font-serif text-lg font-medium text-charcoal-900 flex justify-between items-center hover:bg-ivory-100 transition-colors"
          >
            <span>Jewelry Care Guide</span>
            {openAccordions.care ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
          {openAccordions.care && (
            <div className="p-4 border-t border-ivory-200 text-xs text-charcoal-600 font-light leading-relaxed space-y-2">
              <p>To clean, soak in warm water with mild dish soap and gently brush with a soft microfiber cloth. Avoid exposure to harsh household chemicals, perfumes, or chlorine.</p>
            </div>
          )}
        </div>
      </div>

      {/* 4. Product Reviews Preview */}
      <div className="border-t border-ivory-300 pt-12 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-serif text-2xl font-normal text-charcoal-900">Collector Reviews</h3>
            <div className="flex items-center gap-2 mt-1">
              <Rating value={product.rating} showCount count={product.reviewCount} size="md" />
              <span className="text-xs text-charcoal-500">Based on {product.reviewCount} verified reviews</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {MOCK_REVIEWS.slice(0, 3).map((rev) => (
            <div key={rev.id} className="p-6 rounded-sm bg-ivory-50 border border-ivory-200 space-y-3">
              <Rating value={rev.rating} size="sm" />
              <h4 className="font-serif text-base font-semibold text-charcoal-900">{rev.title}</h4>
              <p className="text-xs text-charcoal-600 font-light leading-relaxed">"{rev.comment}"</p>
              <p className="text-[11px] text-charcoal-400 pt-2 border-t border-ivory-200">{rev.userName} &bull; {rev.createdAt}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Related Products */}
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

      {/* 6. Recently Viewed Products */}
      {recentlyViewedProducts.length > 0 && (
        <div className="border-t border-ivory-300 pt-12 space-y-8">
          <h3 className="font-serif text-xl font-normal text-charcoal-800">Recently Viewed</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {recentlyViewedProducts.map((p) => (
              <Link
                key={p.id}
                to={`/product/${p.slug}`}
                className="group p-2 rounded-sm bg-ivory-50 border border-ivory-200 hover:border-champagne-400 transition-colors flex flex-col items-center text-center space-y-2"
              >
                <img src={p.images[0]?.url} alt="" className="w-20 h-20 object-cover rounded-xs" />
                <p className="font-serif text-xs font-medium text-charcoal-900 line-clamp-1 group-hover:text-champagne-600">{p.name}</p>
                <p className="text-[11px] font-bold text-charcoal-800">${p.price}</p>
              </Link>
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
