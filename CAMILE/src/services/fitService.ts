/**
 * Fit Engine Service – Person 2 Integration Layer
 *
 * Connects to Person 2's Hybrid Bra Fit Engine.
 * The frontend NEVER calculates sizes independently.
 * All fit calculations, sister sizes and fit scoring come from the backend.
 *
 * MOCK MODE: Returns clearly labelled mock data when NEXT_PUBLIC_DEV_MOCK_MODE=true.
 */
import { API_CONFIG, FEATURES } from '@/config';
import type { FitRequest, FitResult, ApiResponse } from '@/types';
import { mockFitCalculate } from './mocks/mockFitService';

// ─── Response Adapter ─────────────────────────────────────────────────────────
function adaptFitResponse(raw: Record<string, unknown>): FitResult {
  return {
    recommendedSize:
      (raw.recommended_size as string) ?? (raw.recommendedSize as string) ?? '',
    bandSize: (raw.band_size as string) ?? (raw.bandSize as string) ?? '',
    cupSize: (raw.cup_size as string) ?? (raw.cupSize as string) ?? '',
    alternativeSizes: Array.isArray(raw.alternative_sizes ?? raw.alternativeSizes)
      ? ((raw.alternative_sizes ?? raw.alternativeSizes) as FitResult['alternativeSizes'])
      : [],
    fitDiagnosis:
      (raw.fit_diagnosis as string) ?? (raw.fitDiagnosis as string) ?? undefined,
    bandGuidance:
      (raw.band_guidance as string) ?? (raw.bandGuidance as string) ?? undefined,
    cupGuidance:
      (raw.cup_guidance as string) ?? (raw.cupGuidance as string) ?? undefined,
    fittingComplaintAnalysis:
      (raw.fitting_complaint_analysis as string) ??
      (raw.fittingComplaintAnalysis as string) ??
      undefined,
    explanation: (raw.explanation as string) ?? undefined,
    confidence: (raw.confidence as FitResult['confidence']) ?? undefined,
    additionalGuidance:
      (raw.additional_guidance as string) ?? (raw.additionalGuidance as string) ?? undefined,
  };
}

// ─── Calculate Fit ────────────────────────────────────────────────────────────
export async function calculateFit(
  request: FitRequest,
): Promise<ApiResponse<FitResult>> {
  if (FEATURES.devMockMode) {
    const mock = await mockFitCalculate(request);
    return { success: true, data: mock };
  }

  const url = `${API_CONFIG.fit.baseUrl}/api/${API_CONFIG.fit.version}/fit/calculate`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.fit.timeout);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-Client': 'camille-concierge',
      },
      body: JSON.stringify(request),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const err = await response.json().catch(() => ({})) as Record<string, string>;
      return {
        success: false,
        error: {
          code: err.code ?? `HTTP_${response.status}`,
          message: err.message ?? 'The fit engine is temporarily unavailable.',
          statusCode: response.status,
        },
      };
    }

    const raw = (await response.json()) as Record<string, unknown>;
    return { success: true, data: adaptFitResponse(raw) };
  } catch (err) {
    clearTimeout(timeoutId);
    return {
      success: false,
      error: {
        code: (err as Error).name === 'AbortError' ? 'TIMEOUT' : 'NETWORK_ERROR',
        message:
          (err as Error).name === 'AbortError'
            ? 'Fit calculation timed out. Please try again.'
            : 'Unable to reach the fit engine. Please try again.',
      },
    };
  }
}

// ─── Fit Diagnosis (complaint-based) ──────────────────────────────────────────
export async function diagnoseFit(
  request: Partial<FitRequest> & { symptoms: string[] },
): Promise<ApiResponse<FitResult>> {
  if (FEATURES.devMockMode) {
    const mock = await mockFitCalculate(request as FitRequest);
    return { success: true, data: mock };
  }

  const url = `${API_CONFIG.fit.baseUrl}/api/${API_CONFIG.fit.version}/fit/diagnose`;
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Client': 'camille-concierge' },
      body: JSON.stringify(request),
    });
    if (!response.ok) {
      return {
        success: false,
        error: { code: `HTTP_${response.status}`, message: 'Fit diagnosis unavailable.' },
      };
    }
    const raw = (await response.json()) as Record<string, unknown>;
    return { success: true, data: adaptFitResponse(raw) };
  } catch {
    return {
      success: false,
      error: { code: 'NETWORK_ERROR', message: 'Unable to reach the fit engine.' },
    };
  }
}

// ─── Fit Recommendations ──────────────────────────────────────────────────────
export async function getFitRecommendations(
  fitResult: FitResult,
): Promise<ApiResponse<{ products: import('@/types').Product[] }>> {
  if (FEATURES.devMockMode) {
    return { success: true, data: { products: fitResult.recommendedProducts ?? [] } };
  }

  const url = `${API_CONFIG.fit.baseUrl}/api/${API_CONFIG.fit.version}/fit/recommend`;
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Client': 'camille-concierge' },
      body: JSON.stringify({ recommended_size: fitResult.recommendedSize }),
    });
    if (!response.ok) {
      return {
        success: false,
        error: { code: `HTTP_${response.status}`, message: 'Fit recommendations unavailable.' },
      };
    }
    const raw = (await response.json()) as { products: import('@/types').Product[] };
    return { success: true, data: raw };
  } catch {
    return {
      success: false,
      error: { code: 'NETWORK_ERROR', message: 'Unable to load fit recommendations.' },
    };
  }
}
