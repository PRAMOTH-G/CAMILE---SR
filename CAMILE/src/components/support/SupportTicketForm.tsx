'use client';
import React, { useState } from 'react';
import { Button, Input, TextArea, Select, Spinner } from '@/components/ui';
import { cn, validateUploadFile } from '@/utils';
import * as supportService from '@/services/supportService';
import type { SupportTicket, SupportCategory } from '@/types';

interface SupportTicketFormProps {
  initialCategory?: SupportCategory;
  orderId?: string;
  onClose?: () => void;
}

const CATEGORIES: { value: SupportCategory; label: string }[] = [
  { value: 'order_issue', label: 'Order Issue' },
  { value: 'delivery_issue', label: 'Delivery Issue' },
  { value: 'product_issue', label: 'Product Issue' },
  { value: 'fit_issue', label: 'Fit Issue' },
  { value: 'return_issue', label: 'Return Issue' },
  { value: 'refund_issue', label: 'Refund Issue' },
  { value: 'payment_issue', label: 'Payment Issue' },
  { value: 'other', label: 'Other' },
];

export function SupportTicketForm({ initialCategory, orderId: initialOrderId, onClose }: SupportTicketFormProps) {
  const [step, setStep] = useState<'form' | 'result'>('form');
  const [category, setCategory] = useState<SupportCategory | ''>(initialCategory ?? '');
  const [orderId, setOrderId] = useState(initialOrderId ?? '');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ticket, setTicket] = useState<SupportTicket | null>(null);

  const handleSubmit = async () => {
    if (!category || !subject || !description) {
      setError('Please fill in all required fields.');
      return;
    }

    setLoading(true);
    setError(null);

    const res = await supportService.createSupportTicket({
      category: category as SupportCategory,
      orderId: orderId || undefined,
      subject,
      description,
      priority: 'medium',
    });

    setLoading(false);

    if (res.success && res.data) {
      setTicket(res.data);
      setStep('result');
    } else {
      setError(res.error?.message ?? 'Unable to create ticket. Please try again.');
    }
  };

  return (
    <div className="bg-white rounded-xl border border-ivory-200 overflow-hidden mx-4 my-2">
      <div className="p-4 space-y-4">
        <h3 className="text-sm font-semibold text-brown-900">Contact Support</h3>

        {step === 'form' && (
          <>
            <Select
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value as SupportCategory)}
              options={CATEGORIES}
            />
            <Input
              label="Order Number (if applicable)"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder="e.g. SR2024110001"
            />
            <Input
              label="Subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Brief summary of your issue"
            />
            <TextArea
              label="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Please describe your issue in detail..."
              rows={4}
            />

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-2">
                <p className="text-xs text-red-700">{error}</p>
              </div>
            )}

            <div className="flex gap-2">
              <Button size="sm" onClick={handleSubmit} isLoading={loading} disabled={!category || !subject || !description}>
                Submit Ticket
              </Button>
              {onClose && <Button size="sm" variant="ghost" onClick={onClose}>Cancel</Button>}
            </div>
          </>
        )}

        {step === 'result' && ticket && (
          <div className="space-y-3 text-center">
            <div className="w-12 h-12 mx-auto bg-green-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-semibold text-brown-900">Ticket Created</p>
              {ticket.ticketNumber && (
                <p className="text-xs text-charcoal-500 mt-1">Ticket #{ticket.ticketNumber}</p>
              )}
            </div>
            {ticket.estimatedResponseTime && (
              <p className="text-xs text-charcoal-600">
                Estimated response: {ticket.estimatedResponseTime}
              </p>
            )}
            <p className="text-xs text-charcoal-500">
              Our team will get back to you as soon as possible.
              You can reference your ticket number for follow-ups.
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
