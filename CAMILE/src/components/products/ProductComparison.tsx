'use client';
import React from 'react';
import { cn, formatCurrency } from '@/utils';
import type { Product } from '@/types';

interface ProductComparisonProps {
  products: Product[];
  onRemove?: (productId: string) => void;
  onAddToCart?: (productId: string, variantId: string) => void;
}

const COMPARISON_FIELDS = [
  { key: 'price', label: 'Price', format: (p: Product) => formatCurrency(p.price) },
  { key: 'fabric', label: 'Fabric', format: (p: Product) => p.attributes?.fabric ?? '—' },
  { key: 'padding', label: 'Padding', format: (p: Product) => p.attributes?.padding ?? '—' },
  { key: 'wire', label: 'Wire', format: (p: Product) => p.attributes?.wire ?? '—' },
  { key: 'care', label: 'Care', format: (p: Product) => p.attributes?.care ?? '—' },
  { key: 'sizes', label: 'Available Sizes', format: (p: Product) => [...new Set(p.variants.map(v => v.size))].join(', ') || '—' },
  { key: 'colours', label: 'Colours', format: (p: Product) => [...new Set(p.variants.map(v => v.colour))].join(', ') || '—' },
  { key: 'rating', label: 'Rating', format: (p: Product) => p.rating ? `${p.rating} / 5` : '—' },
];

export function ProductComparison({ products, onRemove, onAddToCart }: ProductComparisonProps) {
  if (products.length === 0) return null;

  return (
    <div className="bg-white rounded-xl border border-ivory-200 overflow-hidden">
      <div className="px-4 py-3 border-b border-ivory-200 bg-ivory-50">
        <h3 className="text-sm font-semibold text-brown-900">Compare Products</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className="text-left px-4 py-3 text-xs font-medium text-charcoal-500 uppercase tracking-wider border-b border-ivory-100 bg-ivory-50 w-32">
                Feature
              </th>
              {products.map((p) => (
                <th key={p.id} className="text-center px-4 py-3 border-b border-ivory-100 bg-ivory-50 min-w-[160px]">
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-xs font-medium text-brown-900">{p.name}</span>
                    {onRemove && (
                      <button
                        onClick={() => onRemove(p.id)}
                        className="text-2xs text-charcoal-400 hover:text-red-500"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {COMPARISON_FIELDS.map((field) => (
              <tr key={field.key} className="border-b border-ivory-100 last:border-b-0">
                <td className="px-4 py-2.5 text-xs font-medium text-charcoal-600 bg-ivory-50/50">
                  {field.label}
                </td>
                {products.map((p) => (
                  <td key={p.id} className="px-4 py-2.5 text-center text-xs text-brown-800">
                    {field.format(p)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
