const API_BASE = 'https://dummyjson.com';
const CACHE_TTL = 5 * 60 * 1000;

// The catalog is a curated slice of the products API: these are the
// departments the store actually sells.
export const DEPARTMENTS = [
  { slug: 'laptops', label: 'Laptops' },
  { slug: 'smartphones', label: 'Phones' },
  { slug: 'tablets', label: 'Tablets' },
  { slug: 'mobile-accessories', label: 'Accessories' },
  { slug: 'mens-watches', label: 'Watches' },
  { slug: 'sunglasses', label: 'Eyewear' },
  { slug: 'furniture', label: 'Furniture' },
  { slug: 'home-decoration', label: 'Home' },
];

const DEPARTMENT_SLUGS = DEPARTMENTS.map((d) => d.slug);
const CARD_FIELDS = [
  'id',
  'title',
  'brand',
  'price',
  'rating',
  'stock',
  'category',
  'thumbnail',
  'discountPercentage',
  'description',
].join(',');

const cache = new Map();

function readCache(key) {
  const hit = cache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.time > CACHE_TTL) {
    cache.delete(key);
    return null;
  }
  return hit.value;
}

function writeCache(key, value) {
  cache.set(key, { time: Date.now(), value });
  return value;
}

async function request(path, { signal } = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    signal,
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) {
    throw new Error(`The catalog API answered with ${response.status}.`);
  }
  return response.json();
}

export function departmentLabel(slug) {
  const found = DEPARTMENTS.find((d) => d.slug === slug);
  return found ? found.label : 'Collection';
}

export function formatPrice(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(value);
}

export function originalPrice(product) {
  if (!product.discountPercentage) return null;
  const original = product.price / (1 - product.discountPercentage / 100);
  return Math.round(original * 100) / 100;
}

function isInStock(product) {
  return product.stock > 0;
}

function toCard(product) {
  return {
    id: product.id,
    title: product.title,
    brand: product.brand || 'Lumen',
    price: product.price,
    rating: product.rating,
    stock: product.stock,
    category: product.category,
    thumbnail: product.thumbnail,
    discountPercentage: product.discountPercentage || 0,
    description: product.description,
    originalPrice: originalPrice(product),
    inStock: isInStock(product),
  };
}

function keepDepartments(products) {
  return products.filter((p) => DEPARTMENT_SLUGS.includes(p.category));
}

export async function fetchCatalog({ signal } = {}) {
  const cached = readCache('catalog');
  if (cached) return cached;
  const data = await request(`/products?limit=0&select=${CARD_FIELDS}`, { signal });
  const items = keepDepartments(data.products || []).map(toCard);
  return writeCache('catalog', items);
}

export async function searchCatalog(query, { signal } = {}) {
  const trimmed = query.trim();
  if (!trimmed) return fetchCatalog({ signal });
  const key = `search:${trimmed.toLowerCase()}`;
  const cached = readCache(key);
  if (cached) return cached;
  const data = await request(
    `/products/search?q=${encodeURIComponent(trimmed)}&limit=40&select=${CARD_FIELDS}`,
    { signal }
  );
  return writeCache(key, keepDepartments(data.products || []).map(toCard));
}

export async function fetchProduct(id, { signal } = {}) {
  const key = `product:${id}`;
  const cached = readCache(key);
  if (cached) return cached;
  const product = await request(`/products/${encodeURIComponent(id)}`, { signal });
  return writeCache(key, {
    ...toCard(product),
    images: product.images?.length ? product.images : [product.thumbnail],
    sku: product.sku,
    warrantyInformation: product.warrantyInformation,
    shippingInformation: product.shippingInformation,
    returnPolicy: product.returnPolicy,
    availabilityStatus: product.availabilityStatus,
    dimensions: product.dimensions,
    weight: product.weight,
    minimumOrderQuantity: product.minimumOrderQuantity,
  });
}

export async function fetchRelated(category, excludeId, { signal } = {}) {
  const data = await request(
    `/products/category/${encodeURIComponent(category)}?limit=6&select=${CARD_FIELDS}`,
    { signal }
  );
  return (data.products || [])
    .filter((p) => String(p.id) !== String(excludeId))
    .slice(0, 4)
    .map(toCard);
}

export function sortProducts(items, sort) {
  const list = [...items];
  switch (sort) {
    case 'price-asc':
      return list.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return list.sort((a, b) => b.price - a.price);
    case 'rating':
      return list.sort((a, b) => b.rating - a.rating);
    case 'featured':
    default:
      return list.sort((a, b) => b.rating * b.stock - a.rating * a.stock);
  }
}
