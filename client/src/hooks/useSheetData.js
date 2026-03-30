import { useContext } from 'react';
import { SheetDataContext } from '../context/SheetDataContext';

export function useSheetData() {
  const ctx = useContext(SheetDataContext);
  if (!ctx) throw new Error('useSheetData must be used inside SheetDataProvider');
  return ctx;
}
