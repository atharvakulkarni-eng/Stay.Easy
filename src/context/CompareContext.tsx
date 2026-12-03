import React, { createContext, useContext, useState } from 'react';
import { Property } from '../types/index.ts';

interface CompareContextType {
  compareList: Property[];
  addToCompare: (property: Property) => boolean;
  removeFromCompare: (propertyId: string) => void;
  clearCompare: () => void;
  isInCompare: (propertyId: string) => boolean;
  isCompareModalOpen: boolean;
  openCompareModal: () => void;
  closeCompareModal: () => void;
}

const CompareContext = createContext<CompareContextType | undefined>(undefined);

export const CompareProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [compareList, setCompareList] = useState<Property[]>([]);
  const [isCompareModalOpen, setCompareModalOpen] = useState<boolean>(false);

  const addToCompare = (property: Property): boolean => {
    if (compareList.some((p) => p.id === property.id)) {
      removeFromCompare(property.id);
      return false;
    }
    if (compareList.length >= 3) {
      alert('You can compare a maximum of 3 properties side by side. Please remove one first.');
      return false;
    }
    setCompareList((prev) => [...prev, property]);
    return true;
  };

  const removeFromCompare = (propertyId: string) => {
    setCompareList((prev) => prev.filter((p) => p.id !== propertyId));
  };

  const clearCompare = () => {
    setCompareList([]);
  };

  const isInCompare = (propertyId: string): boolean => {
    return compareList.some((p) => p.id === propertyId);
  };

  const openCompareModal = () => {
    setCompareModalOpen(true);
  };

  const closeCompareModal = () => {
    setCompareModalOpen(false);
  };

  return (
    <CompareContext.Provider
      value={{
        compareList,
        addToCompare,
        removeFromCompare,
        clearCompare,
        isInCompare,
        isCompareModalOpen,
        openCompareModal,
        closeCompareModal,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
};

export function useCompare() {
  const context = useContext(CompareContext);
  if (!context) {
    throw new Error('useCompare must be used within a CompareProvider');
  }
  return context;
}
