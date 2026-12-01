'use client';
import React, { useState } from 'react';
import { cn, formatCurrency } from '@/utils';
import { Button, Badge } from '@/components/ui';
import type { Product, ProductVariant } from '@/types';

interface ProductCardProps {
  product: Product;
  compact?: boolean;
  showComparison?: boolean;
  onAddToCart?: (productId: string, variantId: string) => void;
  onViewDetails?: (productId: string) => void;
  onCompare?: (productId: string) => void;
}

export function ProductCard({
  product,
  compact,
  onAddToCart,
  onViewDetails,
  onCompare,
}: ProductCardProps) {
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(
    product.variants[0] ?? null,
  );
  const [selectedSize, setSelectedSize] = useState(product.variants[0]?.size ?? '');
  const [selectedColour, setSelectedColour] = useState(product.variants[0]?.colour ?? '');

  const uniqueSizes = [...new Set(product.variants.map((v) => v.size))];
  const uniqueColours = [...new Set(product.variants.map((v) => v.colour))];

  const handleSizeChange = (size: string) => {
    setSelectedSize(size);
    const variant = product.variants.find(
      (v) => v.size === size && v.colour === selectedColour,
    ) ?? product.variants.find((v) => v.size === size);
    if (variant) {
      setSelectedVariant(variant);
      setSelectedColour(variant.colour);
    }
  };

  const handleColourChange = (colour: string) => {
    setSelectedColour(colour);
    const variant = product.variants.find(
      (v) => v.colour === colour && v.size === selectedSize,
    ) ?? product.variants.find((v) => v.colour === colour);
    if (variant) {
      setSelectedVariant(variant);
      setSelectedSize(variant.size);
    }
  };

  const image = product.images.find((i) => i.isPrimary) ?? product.images[0];
  const isOutOfStock = selectedVariant ? selectedVariant.stock <= 0 : !product.isInStock;
  const displayPrice = selectedVariant?.price ?? product.price;

  return (
    <div
      className={cn(
        'bg-white rounded-xl border border-ivory-200 overflow-hidden',
        'hover:shadow-brand hover:border-brown-200 transition-all duration-200',
        compact ? 'w-full' : 'w-full max-w-sm',
      )}
    >
      {/* Image */}
      <div className={cn('relative bg-ivory-50', compact ? 'h-32' : 'h-48')}>
        {image ? (
          <div className="w-full h-full flex items-center justify-center">
            <div className="w-full h-full bg-gradient-to-br from-ivory-100 to-champagne-100 flex items-center justify-center">
              <span className="text-charcoal-300 text-xs">Product Image</span>
            </div>
          </div>
        ) : (
          <div className="w-full h-full bg-ivory-100 flex items-center justify-center">
            <span className="text-charcoal-300 text-xs">No Image</span>
          </div>
        )}
        {product.compareAtPrice && product.compareAtPrice > product.price && (
          <Badge variant="error" className="absolute top-2 left-2">
            Sale
          </Badge>
        )}
        {product.recommendationReason && (
          <Badge variant="success" className="absolute top-2 right-2">
            Recommended
          </Badge>
        )}
      </div>

      {/* Content */}
      <div className={cn('p-3', compact ? 'p-2.5' : 'p-4')}>
        <h4
          className={cn(
            'font-medium text-brown-900 leading-tight',
            compact ? 'text-xs mb-1' : 'text-sm mb-1.5',
          )}
        >
          {product.name}
        </h4>

        {!compact && product.shortDescription && (
          <p className="text-xs text-charcoal-500 mb-2 line-clamp-2">
            {product.shortDescription}
          </p>
        )}

        {/* Price */}
        <div className="flex items-center gap-2 mb-2">
          <span className={cn('font-semibold text-brown-900', compact ? 'text-sm' : 'text-base')}>
            {formatCurrency(displayPrice)}
          </span>
          {product.compareAtPrice && product.compareAtPrice > displayPrice && (
            <span className="text-xs text-charcoal-400 line-through">
              {formatCurrency(product.compareAtPrice)}
            </span>
          )}
        </div>

        {/* Size selector */}
        {!compact && uniqueSizes.length > 1 && (
          <div className="mb-2">
            <label className="text-2xs font-medium text-charcoal-500 uppercase tracking-wider mb-1 block">
              Size
            </label>
            <div className="flex flex-wrap gap-1">
              {uniqueSizes.map((size) => {
                const variantForSize = product.variants.find(
                  (v) => v.size === size && v.colour === selectedColour,
                ) ?? product.variants.find((v) => v.size === size);
                const outOfStock = !variantForSize || variantForSize.stock <= 0;
                return (
                  <button
                    key={size}
                    onClick={() => handleSizeChange(size)}
                    disabled={outOfStock}
                    className={cn(
                      'px-2 py-1 text-xs rounded-md border transition-colors',
                      selectedSize === size
                        ? 'bg-brand-primary text-white border-brand-primary'
                        : outOfStock
                          ? 'bg-ivory-50 text-charcoal-300 border-ivory-200 cursor-not-allowed line-through'
                          : 'bg-white text-brown-700 border-brown-200 hover:border-brand-primary',
                    )}
                    aria-label={`Size ${size}${outOfStock ? ' (out of stock)' : ''}`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Colour selector */}
        {!compact && uniqueColours.length > 1 && (
          <div className="mb-3">
            <label className="text-2xs font-medium text-charcoal-500 uppercase tracking-wider mb-1 block">
              Colour
            </label>
            <div className="flex flex-wrap gap-1">
              {uniqueColours.map((colour) => (
                <button
                  key={colour}
                  onClick={() => handleColourChange(colour)}
                  className={cn(
                    'px-2 py-1 text-xs rounded-md border transition-colors',
                    selectedColour === colour
                      ? 'bg-brand-primary text-white border-brand-primary'
                      : 'bg-white text-brown-700 border-brown-200 hover:border-brand-primary',
                  )}
                  aria-label={`Colour ${colour}`}
                >
                  {colour}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Stock status */}
        {isOutOfStock && (
          <p className="text-xs text-red-600 mb-2">Currently unavailable</p>
        )}

        {/* Actions */}
        <div className={cn('flex gap-2', compact ? 'flex-col' : 'flex-row')}>
          <Button
            size={compact ? 'xs' : 'sm'}
            variant="primary"
            onClick={() =>
              selectedVariant &&
              onAddToCart?.(product.id, selectedVariant.id)
            }
            disabled={isOutOfStock || !selectedVariant}
            className="flex-1"
          >
            Add to Cart
          </Button>
          {!compact && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => onViewDetails?.(product.id)}
            >
              Details
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
