export interface ColorVariant {
  id: string;
  name: string;
  hex: string;
  imageUrl?: string; // Optional Cloudinary URL for this color
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  categoryId: string; // e.g. 'category1', 'category2', ...
  price: number;
  compareAtPrice?: number;
  isBestseller: boolean;
  isFeatured: boolean;
  badge?: string;
  shortDescription: string;
  quoteDescription: string;
  disclaimerNote: string;
  images: string[]; // Cloudinary URLs; empty shows labeled placeholder frame
  colors: ColorVariant[];
  specs: ProductSpec[];
  trustPills: string[];
  craftHours: string;
  deliveryNote: string;
  pairWithIds: string[];
  inStock: boolean;
  stockNote: string;
  orderIndex: number;
}

export interface Category {
  id: string; // 'category1', 'category2', ...
  slug: string;
  name: string; // Defaults to Category 1, Category 2, ...
  tagline: string;
  description: string;
  imageUrl: string; // Cloudinary URL
  pastelBg: string; // Tailwind class or hex tint
  orderIndex: number;
}

export interface ReviewItem {
  id: string;
  author: string;
  city: string;
  productName: string;
  rating: number;
  text: string;
}

export interface TimelineStep {
  number: string;
  title: string;
  description: string;
}

export interface StatItem {
  value: string;
  label: string;
}

export interface SocialPost {
  id: string;
  imageUrl: string;
  caption: string;
  link: string;
}

export interface SiteSettings {
  brandName: string;
  domain: string;
  logoUrl: string; // Cloudinary URL (blank = placeholder monogram slot)
  logoPlaceholderText: string;
  announcementText: string;
  offerBannerTitle: string;
  offerBannerSubtitle: string;
  freeShippingThreshold: number;
  flatShippingFee: number;
  codFee: number;
  codAdvanceNote: string;
  pairDiscountAmount: number;
  upiId: string;
  upiAccountName: string;
  upiQrImageUrl: string; // Cloudinary URL (blank = placeholder QR frame)
  whatsappNumber: string; // Digits only with country code, e.g. 9198XXXXXXXX
  contactEmail: string;
  instagramHandle: string;
  instagramUrl: string;
  studioLocation: string;
  footerCopyright: string;
  footerTagline: string;
  cloudinaryCloudName: string;
}

export interface HomeContent {
  heroEyebrow: string;
  heroTitle: string;
  heroTitleItalic: string;
  heroSubtitle: string;
  heroPriceLine: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroImageUrl: string;
  heroImageCaption: string;
  categorySectionEyebrow: string;
  categorySectionTitle: string;
  shopSectionEyebrow: string;
  shopSectionTitle: string;
  trustStrip: { title: string; subtitle: string }[];
  spotlightEyebrow: string;
  spotlightTitle: string;
  spotlightDescription: string;
  spotlightCta: string;
  spotlightImageUrl: string;
  spotlightProductSlug: string;
  statementEyebrow: string;
  statementTitle: string;
  statementBody: string;
  statementCta: string;
  stats: StatItem[];
  reviewsEyebrow: string;
  reviewsTitle: string;
  reviews: ReviewItem[];
  faqTitle: string;
  faqs: FaqItem[];
  orderCtaEyebrow: string;
  orderCtaTitle: string;
  orderCtaSubtitle: string;
  orderCtaButton: string;
  socialTitle: string;
  socialPosts: SocialPost[];
  processSteps: TimelineStep[];
}

export interface AboutContent {
  eyebrow: string;
  title: string;
  titleItalic: string;
  lead: string;
  heroImageUrl: string;
  storyParagraphs: string[];
  secondaryImageUrl: string;
  valuesTitle: string;
  values: { title: string; description: string }[];
  atAGlance: { label: string; value: string }[];
}

export interface StoreData {
  settings: SiteSettings;
  home: HomeContent;
  about: AboutContent;
  categories: Category[];
  products: Product[];
  updatedAt: string;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  price: number;
  imageUrl?: string;
  colorName: string;
  colorHex: string;
  quantity: number;
  categoryId: string;
}

export type PaymentMethod = 'UPI_QR' | 'COD';
export type PaymentStatus = 'PENDING_VERIFICATION' | 'PAID' | 'COD_PENDING' | 'FAILED' | 'REFUNDED';
export type OrderStatus =
  | 'NEW'
  | 'PENDING_PAYMENT_CHECK'
  | 'CONFIRMED'
  | 'IN_MAKING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED';

export interface OrderCustomer {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  notes?: string;
}

export interface Order {
  id: string; // e.g. MLD-2026-482193
  createdAt: string;
  updatedAt?: string;
  customer: OrderCustomer;
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  codFee: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  upiUtrNumber?: string;
  upiPaidConfirmation?: boolean;
  upiScreenshotName?: string;
  upiScreenshotDataUrl?: string; // Lightweight preview for local mode or URL on server
  courierName?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  publicStatusNote?: string; // Shown to customer on Track Order page
  adminNotes?: string; // Private internal notes — never returned to customer
}

export interface TrackedOrder {
  id: string;
  createdAt: string;
  updatedAt?: string;
  city: string;
  state: string;
  pincode: string;
  items: Pick<CartItem, 'name' | 'colorName' | 'colorHex' | 'quantity' | 'price'>[];
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  courierName?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  publicStatusNote?: string;
}
