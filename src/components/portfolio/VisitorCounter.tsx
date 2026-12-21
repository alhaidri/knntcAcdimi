'use client';

import { useEffect, useState } from 'react';
import { Eye } from 'lucide-react';
import { usePortfolioStore } from '@/store/usePortfolioStore';

export default function VisitorCounter() {
  const { getColors } = usePortfolioStore();
  const colors = getColors();
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    fetch('/api/visitors').then(r => r.json()).then(d => setCount(d.count)).catch(() => {});
  }, []);

  if (count === null) return null;

  return (
    <span className="flex items-center gap-1.5 text-xs text-[#555]">
      <Eye className="w-3 h-3" style={{ color: colors.primary }} />
      <span className="font-mono" style={{ color: colors.primary }}>{count.toLocaleString()}</span>
      <span>{'visitors'}</span>
    </span>
  );
}
