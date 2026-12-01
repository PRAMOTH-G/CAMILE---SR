/**
 * Product Service – Commerce API Integration
 * Handles product search, catalogue browsing and product detail lookups.
 */
import { API_CONFIG, FEATURES } from '@/config';
import type { Product, ProductSearchParams, ProductSearchResult, ApiResponse } from '@/types';
import { mockProductSearch, mockProductById } from './mocks/mockProductService';

function buildQueryString(params: ProductSearchParams): string {
  const q = new URLSearchParams();
  if (params.query) q.set('q', params.query);
  if (params.category) q.set('category', params.category);
  if (params.size) q.set('size', params.size);
  if (params.colour) q.set('colour', params.colour);
  if (params.minPrice !== undefined) q.set('min_price', String(params.minPrice));
  if (params.maxPrice !== undefined) q.set('max_price', String(params.maxPrice));
  if (params.fabric) q.set('fabric', params.fabric);
  if (params.inStockOnly) q.set('in_stock', 'true');
  if (params.page) q.set('page', String(params.page));
  if (params.limit) q.set('limit', String(params.limit));
  return q.toString();
}

export async function searchProducts(
  params: ProductSearchParams,
): Promise<ApiResponse<ProductSearchResult>> {
  if (FEATURES.devMockMode) {
    const data = await mockProductSearch(params);
    return { success: true, data };
  }

  const url = `${API_CONFIG.commerce.baseUrl}/api/${API_CONFIG.commerce.version}/products?${buildQueryString(params)}`;
  try {
    const response = await fetch(url, {
      headers: { Accept: 'application/json', 'X-Client': 'camille-concierge' },
    });
    if (!response.ok) {
      return {
        success: false,
        error: { code: `HTTP_${response.status}`, message: 'Product search is unavailable.' },
      };
    }
    const data = (await response.json()) as ProductSearchResult;
    return { success: true, data };
  } catch {
    return {
      success: false,
      error: { code: 'NETWORK_ERROR', message: 'Unable to load products.' },
    };
  }
}

export async function getProductById(id: string): Promise<ApiResponse<Product>> {
  if (FEATURES.devMockMode) {
    const product = await mockProductById(id);
    if (!product) {
      return { success: false, error: { code: 'NOT_FOUND', message: 'Product not found.' } };
    }
    return { success: true, data: product };
  }

  const url = `${API_CONFIG.commerce.baseUrl}/api/${API_CONFIG.commerce.version}/products/${id}`;
  try {
    const response = await fetch(url, {
      headers: { Accept: 'application/json', 'X-Client': 'camille-concierge' },
    });
    if (!response.ok) {
      return { success: false, error: { code: `HTTP_${response.status}`, message: 'Product not found.' } };
    }
    const data = (await response.json()) as Product;
    return { success: true, data };
  } catch {
    return { success: false, error: { code: 'NETWORK_ERROR', message: 'Unable to load product.' } };
  }
}
