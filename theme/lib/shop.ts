import productsConfig from '@theme/config/products.json';
import reviewsConfig from '@theme/config/reviews.json';

export interface ProductVideo {
  kind: 'local' | 'youtube' | 'tiktok';
  src: string;
  title: string;
}

export interface Product {
  id: string;
  name: string;
  pack: string;
  price: number;
  originalPrice: number;
  category: string;
  type: string;
  typeSlug: string;
  stock: number;
  image: string;
  description: string;
  videos: ProductVideo[];
}

export interface Review {
  id: string;
  type: string;
  typeSlug: string;
  name: string;
  city: string;
  rating: number;
  text: string;
  sample: boolean;
}

export const products = productsConfig as unknown as Product[];
export const reviews = reviewsConfig as unknown as Review[];

/** Discount % from price vs originalPrice; 0 when there is no discount. */
export function discountPct(product: Product): number {
  if (!product.originalPrice || product.originalPrice <= product.price) return 0;
  return Math.round((1 - product.price / product.originalPrice) * 100);
}

/** "Rs 1,234" */
export function formatRs(amount: number): string {
  return `Rs ${amount.toLocaleString('en-PK')}`;
}

export function getProduct(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}

export function productsByType(typeSlug: string): Product[] {
  return products.filter((p) => p.typeSlug === typeSlug);
}

export function reviewsByType(typeSlug: string): Review[] {
  return reviews.filter((r) => r.typeSlug === typeSlug);
}

/** Distinct product types in catalogue order. */
export function productTypes(): Array<{ slug: string; name: string }> {
  const seen = new Map<string, string>();
  for (const p of products) {
    if (!seen.has(p.typeSlug)) seen.set(p.typeSlug, p.type);
  }
  return [...seen.entries()].map(([slug, name]) => ({ slug, name }));
}
