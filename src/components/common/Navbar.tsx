import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, Heart, ShoppingBag, User, Menu, Shield } from 'lucide-react';
import { useCartStore } from '../../store/useCartStore';
import { useWishlistStore } from '../../store/useWishlistStore';
import { useAuthStore } from '../../store/useAuthStore';
import { Drawer } from '../ui/Drawer';
import { AnnouncementBar } from './AnnouncementBar';
import { GlobalSearchModal } from '../search/GlobalSearchModal';

export const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { openCart, getItemCount } = useCartStore();
  const { items: wishlistItems } = useWishlistStore();
  const { user, isAuthenticated, isAdmin, logout, setRole } = useAuthStore();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);

  const cartCount = getItemCount();
  const wishlistCount = wishlistItems.length;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Shop', path: '/shop' },
    { name: 'New Arrivals', path: '/shop?filter=new' },
    { name: 'Collections', path: '/collections' },
    { name: 'About', path: '/about' },
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setIsSearchOpen(false);
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  return (
    <>
      {/* 1. Slim Announcement Bar */}
      <AnnouncementBar />

      {/* 2. Main Sticky Navbar with Scroll Background Transition */}
      <header
        className={`
          sticky top-0 z-40 transition-all duration-300 border-b
          ${isScrolled
            ? 'bg-ivory-100/95 backdrop-blur-md border-ivory-300/80 shadow-xs py-1'
            : 'bg-ivory-100/90 backdrop-blur-xs border-ivory-200 py-2'}
        `}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Mobile menu trigger */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 text-charcoal-700 hover:text-charcoal-900 focus:outline-none transition-colors"
              aria-label="Open navigation menu"
            >
              <Menu className="w-6 h-6" />
            </button>

            {/* Brand Logo / Wordmark */}
            <Link to="/" className="flex flex-col items-center group">
              <span className="font-serif text-2xl sm:text-3xl font-bold tracking-[0.2em] text-charcoal-900 uppercase transition-colors group-hover:text-champagne-600">
                Aurelia
              </span>
              <span className="text-[9px] tracking-[0.35em] text-champagne-600 uppercase font-sans font-semibold -mt-1">
                Jewels
              </span>
            </Link>

            {/* Desktop Clean Horizontal Navigation */}
            <nav className="hidden lg:flex items-center gap-9">
              {navLinks.map((link) => {
                const isActive =
                  link.path === '/'
                    ? location.pathname === '/'
                    : location.pathname.startsWith(link.path.split('?')[0]);
                return (
                  <Link
                    key={link.name}
                    to={link.path}
                    className={`
                      text-xs uppercase tracking-widest font-medium transition-colors relative py-1.5
                      ${isActive ? 'text-champagne-600 font-semibold' : 'text-charcoal-700 hover:text-charcoal-900'}
                    `}
                  >
                    {link.name}
                    {isActive && (
                      <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-champagne-400 animate-fade-in" />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Utility Icons */}
            <div className="flex items-center gap-3 sm:gap-5">
              {/* Search Button */}
              <button
                onClick={() => setIsSearchOpen(true)}
                className="p-2 text-charcoal-700 hover:text-champagne-600 transition-colors"
                aria-label="Search catalog"
              >
                <Search className="w-5 h-5" />
              </button>

              {/* Wishlist Button */}
              <Link
                to="/wishlist"
                className="p-2 text-charcoal-700 hover:text-champagne-600 transition-colors relative"
                aria-label="View wishlist"
              >
                <Heart className="w-5 h-5" />
                {wishlistCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-champagne-400 text-ivory-50 text-[10px] font-bold rounded-full flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              {/* Account Menu */}
              {isAuthenticated ? (
                <div className="relative group">
                  <Link
                    to={isAdmin ? '/admin' : '/account'}
                    className="p-1.5 text-charcoal-700 hover:text-champagne-600 transition-colors flex items-center gap-1.5 rounded-full hover:bg-ivory-200"
                    aria-label="My Account"
                  >
                    <img
                      src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100'}
                      alt=""
                      className="w-6 h-6 rounded-full object-cover border border-champagne-400"
                    />
                    <span className="text-xs font-medium hidden xl:inline text-charcoal-800">{user?.firstName || user?.name.split(' ')[0]}</span>
                    {isAdmin && (
                      <span className="w-2 h-2 bg-emerald-600 rounded-full border border-ivory-100" />
                    )}
                  </Link>

                  {/* Dropdown Menu */}
                  <div className="absolute right-0 top-full pt-2 hidden group-hover:block w-48 z-50">
                    <div className="bg-ivory-50 border border-ivory-300 rounded-sm shadow-luxury p-2 text-xs text-charcoal-800 space-y-1">
                      <div className="px-2 py-1 border-b border-ivory-200">
                        <p className="font-semibold text-charcoal-900 truncate">{user?.name}</p>
                        <p className="text-[10px] text-charcoal-500 truncate">{user?.email}</p>
                      </div>
                      <Link to="/account" className="block px-2 py-1.5 hover:bg-champagne-100 rounded-xs">Account Overview</Link>
                      <Link to="/account/orders" className="block px-2 py-1.5 hover:bg-champagne-100 rounded-xs">Order History</Link>
                      <Link to="/account/wishlist" className="block px-2 py-1.5 hover:bg-champagne-100 rounded-xs">Wishlist</Link>
                      <Link to="/account/addresses" className="block px-2 py-1.5 hover:bg-champagne-100 rounded-xs">Saved Addresses</Link>
                      {isAdmin && (
                        <Link to="/admin" className="block px-2 py-1.5 bg-emerald-50 text-emerald-800 font-semibold rounded-xs">Admin Dashboard &rarr;</Link>
                      )}
                      <button
                        onClick={() => logout()}
                        className="w-full text-left px-2 py-1.5 text-rose-600 hover:bg-rose-50 rounded-xs font-semibold pt-1 border-t border-ivory-200"
                      >
                        Sign Out
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="p-2 text-charcoal-700 hover:text-champagne-600 transition-colors relative"
                  aria-label="Sign In"
                >
                  <User className="w-5 h-5" />
                </Link>
              )}

              {/* Cart Drawer Toggle */}
              <button
                onClick={openCart}
                className="p-2 text-charcoal-700 hover:text-champagne-600 transition-colors relative"
                aria-label="Open shopping bag"
              >
                <ShoppingBag className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute top-1 right-1 w-4.5 h-4.5 bg-charcoal-800 text-ivory-50 text-[10px] font-bold rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 3. Mobile Navigation Drawer */}
      <Drawer
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        position="left"
        size="sm"
        title="Navigation"
      >
        <div className="flex flex-col gap-6 py-2">
          {/* Role switcher indicator */}
          <div className="bg-ivory-200/80 p-3 rounded-sm border border-ivory-300">
            <span className="text-[10px] uppercase tracking-wider text-charcoal-400 font-semibold block mb-1">
              Active Demo Persona
            </span>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-charcoal-900 capitalize">
                {user?.role || 'Guest'}
              </span>
              <button
                onClick={() => {
                  setRole(isAdmin ? 'CUSTOMER' : 'ADMIN');
                  setIsMobileMenuOpen(false);
                }}
                className="text-[10px] uppercase tracking-wider bg-champagne-400 text-ivory-50 px-2.5 py-1 rounded-xs font-bold"
              >
                Switch Role
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-base font-serif font-medium uppercase tracking-widest text-charcoal-900 hover:text-champagne-600 transition-colors py-2 border-b border-ivory-200"
              >
                {link.name}
              </Link>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-ivory-300 space-y-3">
            <Link
              to={isAdmin ? '/admin' : '/account'}
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-3 text-xs uppercase tracking-widest text-charcoal-800 hover:text-champagne-600 py-1"
            >
              <User className="w-4 h-4 text-champagne-600" />
              <span>{isAdmin ? 'Admin Dashboard' : 'My Account'}</span>
            </Link>
            <Link
              to="/wishlist"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-3 text-xs uppercase tracking-widest text-charcoal-800 hover:text-champagne-600 py-1"
            >
              <Heart className="w-4 h-4 text-champagne-600" />
              <span>Wishlist ({wishlistCount})</span>
            </Link>
          </div>
        </div>
      </Drawer>

      {/* 4. Global Search Modal */}
      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />
    </>
  );
};
