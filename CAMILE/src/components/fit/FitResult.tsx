'use client';
import React from 'react';
import { Button, Badge } from '@/components/ui';
import { cn, formatCurrency } from '@/utils';
import { useFitStore } from '@/store/fitStore';
import { ProductCard } from '@/components/products/ProductCard';
import type { FitResult } from '@/types';

interface FitResultDisplayProps {
  result: FitResult;
  onShopRecommended?: () => void;
  onNewFitting?: () => void;
  onAddToCart?: (productId: string, variantId: string) => void;
}

export function FitResultDisplay({
  result,
  onShopRecommended,
  onNewFitting,
  onAddToCart,
}: FitResultDisplayProps) {
  return (
    <div className="bg-white rounded-xl border border-ivory-200 overflow-hidden mx-4 my-2">
      <div className="p-4 space-y-4">
        {/* Main result */}
        <div className="text-center">
          <p className="text-xs text-charcoal-500 uppercase tracking-wider mb-1">Your Recommended Size</p>
          <div className="text-3xl font-display font-bold text-brand-primary mb-1">
            {result.recommendedSize}
          </div>
          {result.confidence && (
            <Badge variant={result.confidence === 'high' ? 'success' : result.confidence === 'medium' ? 'warning' : 'info'}>
              {result.confidence} confidence
            </Badge>
          )}
        </div>

        {/* Band & Cup guidance */}
        {(result.bandGuidance || result.cupGuidance) && (
          <div className="bg-ivory-50 rounded-lg p-3 space-y-2">
            {result.bandGuidance && (
              <div>
                <span className="text-xs font-medium text-brown-700">Band ({result.bandSize}):</span>
                <p className="text-xs text-charcoal-600 mt-0.5">{result.bandGuidance}</p>
              </div>
            )}
            {result.cupGuidance && (
              <div>
                <span className="text-xs font-medium text-brown-700">Cup ({result.cupSize}):</span>
                <p className="text-xs text-charcoal-600 mt-0.5">{result.cupGuidance}</p>
              </div>
            )}
          </div>
        )}

        {/* Alternative sizes */}
        {result.alternativeSizes && result.alternativeSizes.length > 0 && (
          <div>
            <p className="text-xs font-medium text-brown-700 mb-2">Alternative Sizes</p>
            <div className="flex flex-wrap gap-2">
              {result.alternativeSizes.map((alt) => (
                <div
                  key={alt.size}
                  className="bg-ivory-50 rounded-lg px-3 py-2 border border-ivory-200"
                >
                  <span className="text-sm font-semibold text-brown-800">{alt.size}</span>
                  {alt.note && (
                    <p className="text-2xs text-charcoal-500 mt-0.5">{alt.note}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Fit diagnosis */}
        {result.fitDiagnosis && (
          <div className="bg-champagne-50 border border-champagne-200 rounded-lg p-3">
            <p className="text-xs text-brown-700">{result.fitDiagnosis}</p>
          </div>
        )}

        {/* Complaint analysis */}
        {result.fittingComplaintAnalysis && (
          <div>
            <p className="text-xs font-medium text-brown-700 mb-1">Fitting Analysis</p>
            <p className="text-xs text-charcoal-600">{result.fittingComplaintAnalysis}</p>
          </div>
        )}

        {/* Explanation */}
        {result.explanation && (
          <p className="text-xs text-charcoal-500 italic">{result.explanation}</p>
        )}

        {/* Recommended products */}
        {result.recommendedProducts && result.recommendedProducts.length > 0 && (
          <div>
            <p className="text-xs font-medium text-brown-700 mb-2">Recommended for You</p>
            <div className="flex overflow-x-auto gap-3 pb-2 scrollbar-hide">
              {result.recommendedProducts.map((product) => (
                <div key={product.id} className="shrink-0 w-52">
                  <ProductCard product={product} compact onAddToCart={onAddToCart} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-2 border-t border-ivory-200">
          <Button size="sm" onClick={onShopRecommended} className="flex-1">
            Shop Recommended
          </Button>
          <Button size="sm" variant="outline" onClick={onNewFitting}>
            New Fitting
          </Button>
        </div>
      </div>
    </div>
  );
}
