/**
 * Unit Tests – Fit Store
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useFitStore } from '@/store/fitStore';
import * as fitService from '@/services/fitService';

vi.mock('@/services/fitService');

describe('fitStore', () => {
  beforeEach(() => {
    useFitStore.getState().resetFit();
    vi.clearAllMocks();
  });

  it('starts on fit_intro step', () => {
    expect(useFitStore.getState().step).toBe('fit_intro');
  });

  it('sets measurements', () => {
    useFitStore.getState().setMeasurement('underbust', 76);
    expect(useFitStore.getState().measurements.underbust).toBe(76);
  });

  it('sets unit', () => {
    useFitStore.getState().setUnit('cm');
    expect(useFitStore.getState().unit).toBe('cm');
  });

  it('sets fitting complaints', () => {
    useFitStore.getState().setPreference('fittingComplaints', ['Straps slip off']);
    expect(useFitStore.getState().fittingComplaints).toContain('Straps slip off');
  });

  it('advances steps', () => {
    useFitStore.getState().setStep('fit_measurements');
    expect(useFitStore.getState().step).toBe('fit_measurements');
  });

  it('shows error when measurements missing', async () => {
    await useFitStore.getState().submitMeasurements();
    expect(useFitStore.getState().error).toBeTruthy();
    expect(useFitStore.getState().result).toBeNull();
  });

  it('submits successfully with valid measurements', async () => {
    const mockResult = {
      recommendedSize: '34B',
      bandSize: '34',
      cupSize: 'B',
    };
    vi.mocked(fitService.calculateFit).mockResolvedValue({ success: true, data: mockResult as any });

    useFitStore.getState().setMeasurement('underbust', 76);
    useFitStore.getState().setMeasurement('overbust', 86);
    useFitStore.getState().setUnit('cm');

    await useFitStore.getState().submitMeasurements();
    expect(useFitStore.getState().result).toEqual(mockResult);
    expect(useFitStore.getState().step).toBe('fit_result');
    expect(useFitStore.getState().error).toBeNull();
  });

  it('resets correctly', () => {
    useFitStore.getState().setMeasurement('underbust', 76);
    useFitStore.getState().resetFit();
    expect(useFitStore.getState().measurements.underbust).toBeUndefined();
    expect(useFitStore.getState().result).toBeNull();
  });
});
