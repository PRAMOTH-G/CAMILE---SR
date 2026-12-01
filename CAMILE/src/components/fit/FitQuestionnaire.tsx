'use client';
import React, { useState } from 'react';
import { Button, Input, Select, ProgressBar, Badge } from '@/components/ui';
import { useFitStore } from '@/store/fitStore';
import { cn, isValidMeasurement, cmToInches, inchesToCm } from '@/utils';
import type { MeasurementUnit } from '@/types';

interface FitQuestionnaireProps {
  onComplete?: () => void;
  onCancel?: () => void;
}

const FITTING_COMPLAINTS = [
  'Straps slip off',
  'Band rides up',
  'Cup spillage',
  'Cup gaping',
  'Underwire digs in',
  'Centre front doesn\'t lie flat',
  'Too tight overall',
  'Too loose overall',
];

const USAGE_OPTIONS = [
  { value: 'everyday', label: 'Everyday Wear' },
  { value: 'office', label: 'Office / Work' },
  { value: 'sports', label: 'Sports / Active' },
  { value: 'special', label: 'Special Occasion' },
  { value: 'sleep', label: 'Sleep / Lounge' },
];

const PADDING_OPTIONS = [
  { value: 'unpadded', label: 'Unpadded' },
  { value: 'lightly_padded', label: 'Lightly Padded' },
  { value: 'padded', label: 'Padded' },
  { value: 'push_up', label: 'Push-up' },
  { value: 'no_preference', label: 'No Preference' },
];

const WIRE_OPTIONS = [
  { value: 'wired', label: 'Underwired' },
  { value: 'wireless', label: 'Wireless' },
  { value: 'no_preference', label: 'No Preference' },
];

export function FitQuestionnaire({ onComplete, onCancel }: FitQuestionnaireProps) {
  const store = useFitStore();
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});

  const steps = ['Privacy', 'Measurements', 'Preferences', 'Review'];
  const stepIndex = store.step === 'fit_intro' ? 0
    : store.step === 'fit_measurements' ? 1
      : store.step === 'fit_preferences' ? 2
        : store.step === 'fit_review' ? 3 : 0;
  const progress = ((stepIndex + 1) / steps.length) * 100;

  const validateMeasurements = (): boolean => {
    const errors: Record<string, string> = {};
    const { underbust, overbust } = store.measurements;

    if (!underbust || !isValidMeasurement(underbust, store.unit)) {
      errors.underbust = `Enter a valid underbust (${store.unit === 'cm' ? '50–180 cm' : '20–70 inches'})`;
    }
    if (!overbust || !isValidMeasurement(overbust, store.unit)) {
      errors.overbust = `Enter a valid overbust (${store.unit === 'cm' ? '50–180 cm' : '20–70 inches'})`;
    }
    if (underbust && overbust && overbust <= underbust) {
      errors.overbust = 'Overbust must be larger than underbust.';
    }
    setLocalErrors(errors);
    return Object.keys(errors).length === 0;
  };

  return (
    <div className="bg-white rounded-xl border border-ivory-200 overflow-hidden mx-4 my-2">
      {/* Progress */}
      <div className="px-4 pt-3 pb-2">
        <div className="flex justify-between text-2xs text-charcoal-400 mb-1.5">
          {steps.map((s, i) => (
            <span key={s} className={cn(i <= stepIndex ? 'text-brand-primary font-medium' : '')}>{s}</span>
          ))}
        </div>
        <ProgressBar value={progress} />
      </div>

      <div className="p-4">
        {/* Step 0: Privacy & Consent */}
        {store.step === 'fit_intro' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-brown-900 mb-2">Find Your Perfect Fit</h3>
              <p className="text-xs text-charcoal-500 leading-relaxed">
                We&apos;ll guide you through a quick measurement process to recommend your ideal size.
                This takes about 2 minutes.
              </p>
            </div>
            <div className="bg-ivory-50 rounded-lg p-3 border border-ivory-200">
              <p className="text-xs text-brown-700 leading-relaxed">
                <strong>Your privacy matters.</strong> Your measurements are used only for this fitting session
                and are not stored after your session ends. They are not shared with third parties.
              </p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => { store.setConsent(true); store.setStep('fit_measurements'); }}>
                I Understand — Continue
              </Button>
              {onCancel && (
                <Button size="sm" variant="ghost" onClick={onCancel}>Cancel</Button>
              )}
            </div>
          </div>
        )}

        {/* Step 1: Measurements */}
        {store.step === 'fit_measurements' && (
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-brown-900">Your Measurements</h3>

            {/* Unit toggle */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-charcoal-500">Unit:</span>
              <div className="flex rounded-lg border border-brown-200 overflow-hidden">
                {(['inches', 'cm'] as MeasurementUnit[]).map((u) => (
                  <button
                    key={u}
                    onClick={() => store.setUnit(u)}
                    className={cn(
                      'px-3 py-1 text-xs font-medium transition-colors',
                      store.unit === u ? 'bg-brand-primary text-white' : 'bg-white text-brown-700 hover:bg-ivory-50',
                    )}
                  >
                    {u === 'cm' ? 'Centimetres' : 'Inches'}
                  </button>
                ))}
              </div>
            </div>

            {/* Measurement guide */}
            <div className="bg-champagne-50 rounded-lg p-3 border border-champagne-200">
              <p className="text-xs text-brown-700 leading-relaxed">
                <strong>How to measure:</strong> Use a soft measuring tape. Stand straight and breathe normally.
                Measure your <strong>underbust</strong> (just below your bust) and <strong>overbust</strong> (at
                the fullest point) while wearing an unpadded bra or no bra.
              </p>
            </div>

            <Input
              label={`Underbust (${store.unit})`}
              type="number"
              step="0.5"
              min={store.unit === 'cm' ? 50 : 20}
              max={store.unit === 'cm' ? 180 : 70}
              value={store.measurements.underbust ?? ''}
              onChange={(e) => store.setMeasurement('underbust', parseFloat(e.target.value))}
              error={localErrors.underbust}
              placeholder={store.unit === 'cm' ? 'e.g. 76' : 'e.g. 30'}
            />
            <Input
              label={`Overbust (${store.unit})`}
              type="number"
              step="0.5"
              min={store.unit === 'cm' ? 50 : 20}
              max={store.unit === 'cm' ? 180 : 70}
              value={store.measurements.overbust ?? ''}
              onChange={(e) => store.setMeasurement('overbust', parseFloat(e.target.value))}
              error={localErrors.overbust}
              placeholder={store.unit === 'cm' ? 'e.g. 86' : 'e.g. 34'}
            />

            {/* Optional: current size */}
            <Input
              label="Current bra size (optional)"
              value={store.currentSize}
              onChange={(e) => store.setPreference('currentSize', e.target.value)}
              placeholder="e.g. 34B"
            />

            <div className="flex gap-2">
              <Button size="sm" variant="ghost" onClick={() => store.setStep('fit_intro')}>Back</Button>
              <Button size="sm" onClick={() => {
                if (validateMeasurements()) store.setStep('fit_preferences');
              }}>Next</Button>
            </div>
          </div>
        )}

        {/* Step 2: Preferences */}
        {store.step === 'fit_preferences' && (
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-brown-900">Your Preferences</h3>

            {/* Fitting complaints */}
            <div>
              <label className="text-xs font-medium text-brown-700 block mb-1.5">
                Any current fitting issues? (optional)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {FITTING_COMPLAINTS.map((complaint) => (
                  <button
                    key={complaint}
                    onClick={() => {
                      const current = store.fittingComplaints;
                      const updated = current.includes(complaint)
                        ? current.filter(c => c !== complaint)
                        : [...current, complaint];
                      store.setPreference('fittingComplaints', updated);
                    }}
                    className={cn(
                      'px-2.5 py-1 text-xs rounded-full border transition-colors',
                      store.fittingComplaints.includes(complaint)
                        ? 'bg-brand-primary text-white border-brand-primary'
                        : 'bg-white text-brown-600 border-brown-200 hover:border-brown-300',
                    )}
                  >
                    {complaint}
                  </button>
                ))}
              </div>
            </div>

            <Select
              label="Primary usage"
              value={store.usage}
              onChange={(e) => store.setPreference('usage', e.target.value)}
              options={USAGE_OPTIONS}
            />
            <Select
              label="Padding preference"
              value={store.paddingPreference}
              onChange={(e) => store.setPreference('paddingPreference', e.target.value)}
              options={PADDING_OPTIONS}
            />
            <Select
              label="Wire preference"
              value={store.wirePreference}
              onChange={(e) => store.setPreference('wirePreference', e.target.value as 'wired' | 'wireless' | 'no_preference')}
              options={WIRE_OPTIONS}
            />

            <div className="flex gap-2">
              <Button size="sm" variant="ghost" onClick={() => store.setStep('fit_measurements')}>Back</Button>
              <Button size="sm" onClick={() => store.setStep('fit_review')}>Review</Button>
            </div>
          </div>
        )}

        {/* Step 3: Review & Submit */}
        {store.step === 'fit_review' && (
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-brown-900">Review Your Information</h3>

            <div className="bg-ivory-50 rounded-lg p-3 space-y-2 text-xs text-brown-800">
              <div className="flex justify-between">
                <span className="text-charcoal-500">Underbust:</span>
                <span className="font-medium">{store.measurements.underbust} {store.unit}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-charcoal-500">Overbust:</span>
                <span className="font-medium">{store.measurements.overbust} {store.unit}</span>
              </div>
              {store.currentSize && (
                <div className="flex justify-between">
                  <span className="text-charcoal-500">Current size:</span>
                  <span className="font-medium">{store.currentSize}</span>
                </div>
              )}
              {store.fittingComplaints.length > 0 && (
                <div className="flex justify-between">
                  <span className="text-charcoal-500">Issues:</span>
                  <span className="font-medium text-right max-w-[60%]">{store.fittingComplaints.join(', ')}</span>
                </div>
              )}
              {store.usage && (
                <div className="flex justify-between">
                  <span className="text-charcoal-500">Usage:</span>
                  <span className="font-medium">{USAGE_OPTIONS.find(o => o.value === store.usage)?.label}</span>
                </div>
              )}
            </div>

            {store.error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-xs text-red-700">{store.error}</p>
              </div>
            )}

            <div className="flex gap-2">
              <Button size="sm" variant="ghost" onClick={() => store.setStep('fit_preferences')}>Back</Button>
              <Button
                size="sm"
                onClick={async () => {
                  await store.submitMeasurements();
                  if (store.result) onComplete?.();
                }}
                isLoading={store.isCalculating}
              >
                Get My Fit
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
