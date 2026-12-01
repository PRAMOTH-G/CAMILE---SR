'use client';
import React, { useState } from 'react';
import { Button, Input, TextArea, Select, Badge, Spinner } from '@/components/ui';
import { cn, formatCurrency, validateUploadFile } from '@/utils';
import * as returnService from '@/services/returnService';
import { RETURN_STATUS_LABELS } from '@/utils';
import type { ReturnRequest as ReturnRequestType, ReturnReason, ReturnType } from '@/types';

interface ReturnRequestProps {
  orderId?: string;
  orderItemId?: string;
  onClose?: () => void;
}

const RETURN_REASONS: { value: ReturnReason; label: string }[] = [
  { value: 'wrong_size', label: 'Wrong Size' },
  { value: 'damaged_product', label: 'Damaged Product' },
  { value: 'wrong_product_received', label: 'Wrong Product Received' },
  { value: 'quality_issue', label: 'Quality Issue' },
  { value: 'not_as_described', label: 'Not As Described' },
  { value: 'other', label: 'Other' },
];

export function ReturnRequest({ orderId: initialOrderId, orderItemId: initialItemId, onClose }: ReturnRequestProps) {
  const [step, setStep] = useState<'form' | 'confirm' | 'result'>('form');
  const [orderId, setOrderId] = useState(initialOrderId ?? '');
  const [orderItemId, setOrderItemId] = useState(initialItemId ?? '');
  const [returnType, setReturnType] = useState<ReturnType>('return');
  const [reason, setReason] = useState<ReturnReason | ''>('');
  const [description, setDescription] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ReturnRequestType | null>(null);

  const handleFileAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files ?? []);
    for (const file of selectedFiles) {
      const validation = validateUploadFile(file);
      if (!validation.valid) {
        setFileError(validation.error ?? 'Invalid file.');
        return;
      }
    }
    setFileError(null);
    setFiles((prev) => [...prev, ...selectedFiles].slice(0, 5));
  };

  const handleSubmit = async () => {
    if (!orderId || !orderItemId || !reason) {
      setError('Please fill in all required fields.');
      return;
    }

    setStep('confirm');
  };

  const handleConfirm = async () => {
    setLoading(true);
    setError(null);

    // Upload attachments first if any
    const attachmentUrls: string[] = [];
    for (const file of files) {
      const uploadRes = await returnService.uploadReturnAttachment(file);
      if (uploadRes.success && uploadRes.data) {
        attachmentUrls.push(uploadRes.data.url);
      }
    }

    const res = await returnService.submitReturn({
      orderId,
      orderItemId,
      type: returnType,
      reason: reason as ReturnReason,
      description: description || undefined,
      attachmentUrls: attachmentUrls.length > 0 ? attachmentUrls : undefined,
    });

    setLoading(false);

    if (res.success && res.data) {
      setResult(res.data);
      setStep('result');
    } else {
      setError(res.error?.message ?? 'Unable to submit return request.');
      setStep('form');
    }
  };

  return (
    <div className="bg-white rounded-xl border border-ivory-200 overflow-hidden mx-4 my-2">
      <div className="p-4 space-y-4">
        <h3 className="text-sm font-semibold text-brown-900">
          {returnType === 'exchange' ? 'Exchange Request' : 'Return Request'}
        </h3>

        {step === 'form' && (
          <>
            <Input
              label="Order Number"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder="e.g. SR2024110001"
            />
            <Input
              label="Item ID"
              value={orderItemId}
              onChange={(e) => setOrderItemId(e.target.value)}
              placeholder="Item to return"
            />

            {/* Return / Exchange toggle */}
            <div>
              <label className="text-xs font-medium text-brown-700 block mb-1.5">Type</label>
              <div className="flex rounded-lg border border-brown-200 overflow-hidden">
                {(['return', 'exchange'] as ReturnType[]).map((t) => (
                  <button
                    key={t}
                    onClick={() => setReturnType(t)}
                    className={cn(
                      'flex-1 px-3 py-1.5 text-xs font-medium transition-colors capitalize',
                      returnType === t ? 'bg-brand-primary text-white' : 'bg-white text-brown-700',
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <Select
              label="Reason"
              value={reason}
              onChange={(e) => setReason(e.target.value as ReturnReason)}
              options={RETURN_REASONS}
            />

            <TextArea
              label="Additional details (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the issue..."
              rows={3}
            />

            {/* File upload */}
            <div>
              <label className="text-xs font-medium text-brown-700 block mb-1.5">
                Attach images (optional, max 5)
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleFileAdd}
                className="text-xs text-charcoal-500 file:mr-2 file:px-3 file:py-1.5 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-ivory-100 file:text-brown-700 hover:file:bg-ivory-200"
              />
              {fileError && <p className="text-xs text-red-600 mt-1">{fileError}</p>}
              {files.length > 0 && (
                <div className="flex gap-1 mt-2">
                  {files.map((f, i) => (
                    <span key={i} className="text-2xs bg-ivory-100 px-2 py-0.5 rounded">{f.name}</span>
                  ))}
                </div>
              )}
            </div>

            {/* Hygiene notice */}
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
              <p className="text-xs text-amber-800">
                <strong>Please note:</strong> Returns and exchanges are subject to our policy.
                Some items may have restrictions due to hygiene regulations.
                Eligibility will be confirmed by our team after submission.
              </p>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-2">
                <p className="text-xs text-red-700">{error}</p>
              </div>
            )}

            <div className="flex gap-2">
              <Button size="sm" onClick={handleSubmit} disabled={!orderId || !orderItemId || !reason}>
                Review & Submit
              </Button>
              {onClose && <Button size="sm" variant="ghost" onClick={onClose}>Cancel</Button>}
            </div>
          </>
        )}

        {step === 'confirm' && (
          <div className="space-y-3">
            <p className="text-xs text-brown-700">Please confirm your {returnType} request:</p>
            <div className="bg-ivory-50 rounded-lg p-3 space-y-1 text-xs">
              <p><span className="text-charcoal-500">Order:</span> {orderId}</p>
              <p><span className="text-charcoal-500">Type:</span> {returnType}</p>
              <p><span className="text-charcoal-500">Reason:</span> {RETURN_REASONS.find(r => r.value === reason)?.label}</p>
              {description && <p><span className="text-charcoal-500">Details:</span> {description}</p>}
              {files.length > 0 && <p><span className="text-charcoal-500">Attachments:</span> {files.length} file(s)</p>}
            </div>

            <div className="flex gap-2">
              <Button size="sm" onClick={handleConfirm} isLoading={loading}>
                Confirm Submission
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setStep('form')}>Back</Button>
            </div>
          </div>
        )}

        {step === 'result' && result && (
          <div className="space-y-3 text-center">
            <div className="w-12 h-12 mx-auto bg-green-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-semibold text-brown-900">Request Submitted</p>
              {result.id && (
                <p className="text-xs text-charcoal-500 mt-1">Reference: {result.id}</p>
              )}
            </div>
            <p className="text-xs text-charcoal-600">
              Our team will review your request and get back to you within 24–48 hours.
            </p>
            {onClose && (
              <Button size="sm" variant="ghost" onClick={onClose}>Close</Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
