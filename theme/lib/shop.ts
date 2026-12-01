// Shop catalogue data — Firestore is the source of truth, local JSON is
// the fallback. At build time this fetches the `products` and `reviews`
// collections from Firestore (public reads, no auth needed); when Firestore
// is empty or unreachable it falls back to the bundled JSON configs, so a
// build never breaks because of the catalogue. Admin edits in Firestore
// (via /admin/) therefore appear on the site after the next deploy.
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

// ---------- Firestore REST (public read) ----------
const FIRESTORE_REST =
  'https://firestore.googleapis.com/v1/projects/mehndicone-acaa7/databases/(default)/documents';

interface FirestoreValue {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
  booleanValue?: boolean;
  arrayValue?: { values?: FirestoreValue[] };
  mapValue?: { fields?: Record<string, FirestoreValue> };
  nullValue?: null;
}

function parseValue(v: FirestoreValue | undefined): unknown {
  if (!v) return undefined;
  if (v.stringValue !== undefined) return v.stringValue;
  if (v.integerValue !== undefined) return Number(v.integerValue);
  if (v.doubleValue !== undefined) return v.doubleValue;
  if (v.booleanValue !== undefined) return v.booleanValue;
  if (v.arrayValue) return (v.arrayValue.values ?? []).map(parseValue);
  if (v.mapValue) {
    const out: Record<string, unknown> = {};
    for (const [k, val] of Object.entries(v.mapValue.fields ?? {})) out[k] = parseValue(val);
    return out;
  }
  return undefined;
}

interface RawDoc {
  docId: string;
  fields: Record<string, unknown>;
}

async function fetchCollection(name: string): Promise<RawDoc[]> {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    let res: Response;
    try {
      res = await fetch(`${FIRESTORE_REST}/${name}?pageSize=200`, { signal: ctrl.signal });
    } finally {
      clearTimeout(timer);
    }
    if (!res.ok) return [];
    const json = (await res.json()) as {
      documents?: Array<{ name?: string; fields?: Record<string, FirestoreValue> }>;
    };
    const docs = Array.isArray(json.documents) ? json.documents : [];
    return docs.map((d) => {
      const fields: Record<string, unknown> = {};
      for (const [k, val] of Object.entries(d.fields ?? {})) fields[k] = parseValue(val);
      return { docId: String(d.name ?? '').split('/').pop() ?? '', fields };
    });
  } catch {
    return [];
  }
}

const asString = (v: unknown, fallback = ''): string =>
  typeof v === 'string' ? v : fallback;
const asNumber = (v: unknown, fallback = 0): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};
const slugify = (s: string): string =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'product';

function toProduct(raw: RawDoc): Product | null {
  const f = raw.fields;
  if (f.active === false) return null; // hidden from the shop, not deleted
  const id = asString(f.id) || raw.docId;
  const name = asString(f.name);
  if (!id || !name) return null;
  const type = asString(f.type, asString(f.category, 'Fresh Cones'));
  const videosRaw = Array.isArray(f.videos) ? f.videos : [];
  const videos: ProductVideo[] = videosRaw
    .map((v) => {
      const m = (v ?? {}) as Record<string, unknown>;
      const kind = asString(m.kind);
      const src = asString(m.src);
      if (!src) return null;
      return {
        kind: kind === 'youtube' || kind === 'tiktok' ? kind : 'local',
        src,
        title: asString(m.title),
      } as ProductVideo;
    })
    .filter((v): v is ProductVideo => v !== null);
  const price = asNumber(f.price, 0);
  return {
    id,
    name,
    pack: asString(f.pack, 'Single'),
    price,
    originalPrice: asNumber(f.originalPrice, price),
    category: asString(f.category, type),
    type,
    typeSlug: asString(f.typeSlug, slugify(type)),
    stock: asNumber(f.stock, 0),
    image: asString(f.image, '/images/cone-product.webp'),
    description: asString(f.description),
    videos,
  };
}

function toReview(raw: RawDoc): Review | null {
  const f = raw.fields;
  const id = asString(f.id) || raw.docId;
  const name = asString(f.name);
  const text = asString(f.text);
  if (!id || !name || !text) return null;
  const type = asString(f.type, 'Fresh Cones');
  return {
    id,
    type,
    typeSlug: asString(f.typeSlug, slugify(type)),
    name,
    city: asString(f.city),
    rating: Math.max(1, Math.min(5, Math.round(asNumber(f.rating, 5)))),
    text,
    sample: f.sample === true,
  };
}

async function loadCatalog(): Promise<{ products: Product[]; reviews: Review[] }> {
  const [productDocs, reviewDocs] = await Promise.all([
    fetchCollection('products'),
    fetchCollection('reviews'),
  ]);
  const fromFirestore = productDocs.map(toProduct).filter((p): p is Product => p !== null);
  const reviewsFromFirestore = reviewDocs.map(toReview).filter((r): r is Review => r !== null);
  return {
    products:
      fromFirestore.length > 0 ? fromFirestore : (productsConfig as unknown as Product[]),
    reviews:
      reviewsFromFirestore.length > 0
        ? reviewsFromFirestore
        : (reviewsConfig as unknown as Review[]),
  };
}

const catalog = await loadCatalog();

export const products = catalog.products;
export const reviews = catalog.reviews;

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
