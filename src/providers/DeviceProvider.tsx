'use client'

import React, { createContext, useContext, useState, useEffect } from 'react';

interface DeviceContextType {
  isMobile: boolean | null;
}

const DeviceContext = createContext<DeviceContextType | undefined>(undefined);

export const DeviceProvider: React.FC<{
  initialIsMobile?: boolean;
  children: React.ReactNode;
}> = ({ initialIsMobile = false, children }) => {
  const [isMobile, setIsMobile] = useState<boolean | null>(initialIsMobile);

  useEffect(() => {
    const viewport = window.matchMedia('(max-width: 1024px)');
    const checkMobile = () => {
      setIsMobile(viewport.matches);
    };

    checkMobile();

    viewport.addEventListener('change', checkMobile);
    return () => viewport.removeEventListener('change', checkMobile);
  }, []);

  return (
    <DeviceContext.Provider value={{ isMobile }}>
      {children}
    </DeviceContext.Provider>
  );
};

export const useDevice = () => {
  const context = useContext(DeviceContext);
  if (context === undefined) {
    throw new Error('useDevice must be used within a DeviceProvider');
  }
  return context;
};
