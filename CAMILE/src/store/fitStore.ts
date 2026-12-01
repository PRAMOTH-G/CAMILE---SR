/**
 * Fit Store – State management for the bra fitting questionnaire workflow.
 */
import { create } from 'zustand';
import type {
  FitMeasurements,
  FitRequest,
  FitResult,
  MeasurementUnit,
  WorkflowStep,
} from '@/types';
import * as fitService from '@/services/fitService';

interface FitState {
  // Workflow step
  step: WorkflowStep;
  // Measurements
  measurements: Partial<FitMeasurements>;
  unit: MeasurementUnit;
  // Preferences
  currentSize: string;
  currentBrand: string;
  fittingComplaints: string[];
  preferredStyle: string;
  paddingPreference: string;
  wirePreference: 'wired' | 'wireless' | 'no_preference';
  usage: string;
  // Privacy consent
  hasConsented: boolean;
  // Result
  result: FitResult | null;
  isCalculating: boolean;
  error: string | null;

  // Actions
  setStep: (step: WorkflowStep) => void;
  setMeasurement: (field: keyof FitMeasurements, value: number) => void;
  setUnit: (unit: MeasurementUnit) => void;
  setPreference: (field: string, value: string | string[]) => void;
  setConsent: (consent: boolean) => void;
  submitMeasurements: () => Promise<void>;
  resetFit: () => void;
}

export const useFitStore = create<FitState>((set, get) => ({
  step: 'fit_intro',
  measurements: {},
  unit: 'inches',
  currentSize: '',
  currentBrand: '',
  fittingComplaints: [],
  preferredStyle: '',
  paddingPreference: '',
  wirePreference: 'no_preference',
  usage: '',
  hasConsented: false,
  result: null,
  isCalculating: false,
  error: null,

  setStep: (step) => set({ step }),

  setMeasurement: (field, value) =>
    set((s) => ({
      measurements: { ...s.measurements, [field]: value },
    })),

  setUnit: (unit) => set({ unit }),

  setPreference: (field, value) =>
    set((s) => ({ ...s, [field]: value })),

  setConsent: (hasConsented) => set({ hasConsented }),

  submitMeasurements: async () => {
    const s = get();
    const { measurements, unit, currentSize, currentBrand, fittingComplaints, preferredStyle, paddingPreference, wirePreference, usage } = s;

    if (!measurements.underbust || !measurements.overbust) {
      set({ error: 'Please provide both underbust and overbust measurements.' });
      return;
    }

    set({ isCalculating: true, error: null });

    const request: FitRequest = {
      measurements: {
        underbust: measurements.underbust,
        overbust: measurements.overbust,
        unit,
      },
      currentSize: currentSize || undefined,
      currentBrand: currentBrand || undefined,
      fittingComplaints: fittingComplaints.length > 0 ? fittingComplaints : undefined,
      preferredStyle: preferredStyle || undefined,
      paddingPreference: paddingPreference || undefined,
      wirePreference,
      usage: usage || undefined,
    };

    const res = await fitService.calculateFit(request);
    if (res.success && res.data) {
      set({ result: res.data, isCalculating: false, step: 'fit_result' });
    } else {
      set({
        error: res.error?.message ?? 'Unable to calculate fit. Please try again.',
        isCalculating: false,
      });
    }
  },

  resetFit: () =>
    set({
      step: 'fit_intro',
      measurements: {},
      currentSize: '',
      currentBrand: '',
      fittingComplaints: [],
      preferredStyle: '',
      paddingPreference: '',
      wirePreference: 'no_preference',
      usage: '',
      hasConsented: false,
      result: null,
      isCalculating: false,
      error: null,
    }),
}));
