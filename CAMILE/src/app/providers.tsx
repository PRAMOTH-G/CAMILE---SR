'use client';
import React, { useEffect } from 'react';
import { useUIStore } from '@/store/uiStore';
import { ToastContainer } from '@/components/ui';

export function Providers({ children }: { children: React.ReactNode }) {
  const setIsMobile = useUIStore((s) => s.setIsMobile);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.matchMedia('(max-width: 768px)').matches);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, [setIsMobile]);

  return (
    <>
      {children}
      <ToastContainer />
    </>
  );
}
