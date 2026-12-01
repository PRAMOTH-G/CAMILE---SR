/**
 * DEVELOPMENT MOCK – Fit Service
 * Returns clearly labelled simulated fit results.
 * NEVER used in production. NEVER calculates real sizes.
 */
import type { FitRequest, FitResult } from '@/types';

const delay = (ms: number) => new Promise(r => setTimeout(r, ms));

export async function mockFitCalculate(_request: FitRequest): Promise<FitResult> {
  await delay(1200);
  return {
    recommendedSize: '34B',
    bandSize: '34',
    cupSize: 'B',
    alternativeSizes: [
      { size: '32C', bandSize: '32', cupSize: 'C', note: 'Sister size – tighter band' },
      { size: '36A', bandSize: '36', cupSize: 'A', note: 'Sister size – looser band' },
    ],
    fitDiagnosis: '[DEV MODE] This is a simulated fit result. Connect Person 2\'s Fit Engine for real calculations.',
    bandGuidance: 'The band should sit firmly and horizontally around your ribcage.',
    cupGuidance: 'The cup should fully contain and support your breast tissue without spillage.',
    explanation: '[DEV MODE] Size calculated using demonstration data only.',
    confidence: 'low',
    additionalGuidance: 'Please consult an in-store fitting specialist for the most accurate sizing.',
  };
}
