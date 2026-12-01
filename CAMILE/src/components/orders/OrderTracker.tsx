'use client';
import React, { useState } from 'react';
import { Button, Input, Badge, Spinner } from '@/components/ui';
import { cn, formatDate, formatCurrency } from '@/utils';
import * as orderService from '@/services/orderService';
import { ORDER_STATUS_LABELS } from '@/utils';
import type { Order } from '@/types';

interface OrderTrackerProps {
  onClose?: () => void;
}

export function OrderTracker({ onClose }: OrderTrackerProps) {
  const [orderInput, setOrderInput] = useState('');
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLookup = async () => {
    if (!orderInput.trim()) return;
    setLoading(true);
    setError(null);
    setOrder(null);

    const res = await orderService.getOrder(orderInput.trim());
    setLoading(false);
    if (res.success && res.data) {
      setOrder(res.data);
    } else {
      setError(res.error?.message ?? 'Order not found.');
    }
  };

  const statusSteps: Array<{ key: string; label: string }> = [
    { key: 'confirmed', label: 'Confirmed' },
    { key: 'processing', label: 'Processing' },
    { key: 'shipped', label: 'Shipped' },
    { key: 'out_for_delivery', label: 'Out for Delivery' },
    { key: 'delivered', label: 'Delivered' },
  ];

  const getStatusIndex = (status: string) => {
    const idx = statusSteps.findIndex(s => s.key === status);
    return idx >= 0 ? idx : -1;
  };

  return (
    <div className="bg-white rounded-xl border border-ivory-200 overflow-hidden mx-4 my-2">
      <div className="p-4 space-y-4">
        <h3 className="text-sm font-semibold text-brown-900">Track Your Order</h3>

        {!order && (
          <>
            <Input
              label="Order Number"
              value={orderInput}
              onChange={(e) => setOrderInput(e.target.value)}
              placeholder="e.g. SR2024110001"
              error={error ?? undefined}
            />
            <div className="flex gap-2">
              <Button size="sm" onClick={handleLookup} isLoading={loading}>
                Track Order
              </Button>
              {onClose && (
                <Button size="sm" variant="ghost" onClick={onClose}>Cancel</Button>
              )}
            </div>
          </>
        )}

        {loading && (
          <div className="flex justify-center py-6">
            <Spinner />
          </div>
        )}

        {order && (
          <div className="space-y-4">
            {/* Order header */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-charcoal-500">Order</p>
                <p className="text-sm font-semibold text-brown-900">{order.orderNumber}</p>
              </div>
              <Badge
                variant={
                  order.status === 'delivered' ? 'success'
                    : order.status === 'cancelled' ? 'error'
                      : 'warning'
                }
              >
                {ORDER_STATUS_LABELS[order.status] ?? order.status}
              </Badge>
            </div>

            {/* Status timeline */}
            {!['cancelled', 'returned', 'refunded'].includes(order.status) && (
              <div className="flex items-center gap-1 overflow-x-auto pb-1">
                {statusSteps.map((step, i) => {
                  const currentIdx = getStatusIndex(order.status);
                  const isComplete = i <= currentIdx;
                  const isCurrent = i === currentIdx;
                  return (
                    <React.Fragment key={step.key}>
                      <div className="flex flex-col items-center min-w-[60px]">
                        <div className={cn(
                          'w-5 h-5 rounded-full flex items-center justify-center text-2xs font-bold',
                          isComplete ? 'bg-green-500 text-white' : 'bg-ivory-200 text-charcoal-400',
                          isCurrent && 'ring-2 ring-green-300',
                        )}>
                          {isComplete ? '✓' : i + 1}
                        </div>
                        <span className={cn(
                          'text-2xs mt-1 text-center',
                          isComplete ? 'text-green-700 font-medium' : 'text-charcoal-400',
                        )}>{step.label}</span>
                      </div>
                      {i < statusSteps.length - 1 && (
                        <div className={cn(
                          'flex-1 h-0.5 min-w-[12px] mt-[-12px]',
                          i < currentIdx ? 'bg-green-400' : 'bg-ivory-200',
                        )} />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            )}

            {/* Order items */}
            <div className="space-y-2">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center gap-3 p-2 bg-ivory-50 rounded-lg">
                  <div className="w-10 h-10 bg-ivory-200 rounded-lg flex items-center justify-center shrink-0">
                    <span className="text-2xs text-charcoal-400">IMG</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-brown-900 truncate">{item.name}</p>
                    <p className="text-2xs text-charcoal-500">{item.size} · {item.colour} · Qty: {item.quantity}</p>
                  </div>
                  <span className="text-xs font-medium text-brown-900 shrink-0">{formatCurrency(item.price)}</span>
                </div>
              ))}
            </div>

            {/* Shipment info */}
            {order.shipment && (
              <div className="bg-ivory-50 rounded-lg p-3 text-xs space-y-1">
                {order.shipment.carrier && <p><span className="text-charcoal-500">Carrier:</span> {order.shipment.carrier}</p>}
                {order.shipment.trackingNumber && <p><span className="text-charcoal-500">Tracking:</span> {order.shipment.trackingNumber}</p>}
                {order.shipment.estimatedDelivery && <p><span className="text-charcoal-500">Expected:</span> {formatDate(order.shipment.estimatedDelivery)}</p>}
              </div>
            )}

            {/* Total */}
            <div className="flex justify-between pt-2 border-t border-ivory-200">
              <span className="text-xs text-charcoal-500">Total</span>
              <span className="text-sm font-semibold text-brown-900">{formatCurrency(order.total)}</span>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <Button size="sm" variant="ghost" onClick={() => { setOrder(null); setOrderInput(''); }}>
                Track Another
              </Button>
              {onClose && (
                <Button size="sm" variant="ghost" onClick={onClose}>Close</Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
