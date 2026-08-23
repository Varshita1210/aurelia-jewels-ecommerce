import { ApiClient, ApiResponse } from './apiClient';

export interface ContentBlockItem {
  id: string;
  key: string;
  type: string;
  title?: string;
  subtitle?: string;
  content?: string;
  imageUrl?: string;
  mobileImageUrl?: string;
  ctaText?: string;
  ctaUrl?: string;
  metadata?: any;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  isActive: boolean;
  startsAt?: string;
  expiresAt?: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface HomeContentData {
  hero: {
    heading: string;
    subheading: string;
    ctaText: string;
    ctaUrl: string;
    desktopImage: string;
    mobileImage: string;
  } | null;
  announcement: {
    message: string;
    ctaUrl: string;
    isActive: boolean;
  } | null;
  banners: Array<{
    id: string;
    key: string;
    title?: string;
    subtitle?: string;
    content?: string;
    ctaText?: string;
    ctaUrl?: string;
    imageUrl?: string;
  }>;
  featuredCollections: any[];
  about: {
    heading: string;
    description: string;
    imageUrl: string;
    ctaText: string;
    ctaUrl: string;
  } | null;
  footer: {
    description: string;
    email: string;
    phone: string;
    address: string;
    socialLinks: {
      instagram?: string;
      facebook?: string;
      pinterest?: string;
      youtube?: string;
    };
  } | null;
  seo: {
    title: string;
    description: string;
  } | null;
}

export const contentService = {
  /**
   * Public: Get aggregated home content with graceful fallbacks
   */
  async getPublicHomeContent(): Promise<HomeContentData> {
    try {
      const res = await ApiClient.request<HomeContentData>('/content/home', { method: 'GET' });
      if (res.success && res.data) {
        return res.data;
      }
    } catch (err) {
      console.warn('CMS API offline, returning graceful storefront fallbacks', err);
    }

    // Graceful Fallback Content
    return {
      hero: {
        heading: 'Timeless pieces, made for every chapter.',
        subheading: 'Handcrafted fine jewelry designed to celebrate life\'s unforgettable moments.',
        ctaText: 'Explore Collection',
        ctaUrl: '/shop',
        desktopImage: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=2070&auto=format&fit=crop',
        mobileImage: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=2070&auto=format&fit=crop',
      },
      announcement: {
        message: 'Complimentary insured shipping on all domestic orders above ₹5,000.',
        ctaUrl: '/shop',
        isActive: true,
      },
      banners: [],
      featuredCollections: [],
      about: {
        heading: 'Craftsmanship & Elegance',
        description: 'At Aurelia Jewels, every piece is ethically sourced and meticulously handcrafted by master artisans to deliver timeless luxury that lasts a lifetime.',
        imageUrl: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=1000&auto=format&fit=crop',
        ctaText: 'Read Our Story',
        ctaUrl: '/about',
      },
      footer: {
        description: 'Aurelia Jewels is a premier fine jewelry house offering ethically crafted luxury designs.',
        email: 'concierge@aureliajewels.com',
        phone: '+1 (800) 555-AURELIA',
        address: '740 Fifth Avenue, Suite 1200, New York, NY 10019',
        socialLinks: {
          instagram: 'https://instagram.com',
          facebook: 'https://facebook.com',
          pinterest: 'https://pinterest.com',
          youtube: 'https://youtube.com',
        },
      },
      seo: {
        title: 'Aurelia Jewels | Fine Handcrafted Luxury Jewelry',
        description: 'Discover ethically sourced diamond rings, gold necklaces, and fine gemstone jewelry crafted with perfection.',
      },
    };
  },

  /**
   * Admin: Get all CMS content blocks
   */
  async getAllBlocks(): Promise<ApiResponse<ContentBlockItem[]>> {
    return ApiClient.request<ContentBlockItem[]>('/admin/content', { method: 'GET' });
  },

  /**
   * Admin: Get block by key
   */
  async getBlockByKey(key: string): Promise<ApiResponse<ContentBlockItem>> {
    return ApiClient.request<ContentBlockItem>(`/admin/content/${key}`, { method: 'GET' });
  },

  /**
   * Admin: Save/Upsert block
   */
  async upsertBlock(data: Partial<ContentBlockItem>): Promise<ApiResponse<ContentBlockItem>> {
    return ApiClient.request<ContentBlockItem>('/admin/content', {
      method: 'POST',
      body: data,
    });
  },

  /**
   * Admin: Delete block
   */
  async deleteBlock(key: string): Promise<ApiResponse<any>> {
    return ApiClient.request<any>(`/admin/content/${key}`, { method: 'DELETE' });
  },
};
