import React from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Download, X } from 'lucide-react';

interface HistoryFilterBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onResetFilter: () => void;
  onExportPdf: () => void;
  totalCount: number;
  filteredCount: number;
}

export default function HistoryFilterBar({
  searchQuery,
  onSearchChange,
  onResetFilter,
  onExportPdf,
  totalCount,
  filteredCount,
}: HistoryFilterBarProps) {
  const isAllActive = searchQuery.trim() === '';

  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
      <div className="relative flex-1 max-w-lg">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        <Input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Filter berdasarkan plat nomor, nama kendaraan, paket servis, atau nomor invoice..."
          className="pl-10 pr-9 h-10 rounded-xl bg-white border-slate-200 text-xs shadow-2xs focus-visible:ring-2 focus-visible:ring-blue-600/20 focus-visible:border-blue-600"
        />
        {!isAllActive && (
          <button
            type="button"
            onClick={onResetFilter}
            aria-label="Hapus kata kunci pencarian"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant={isAllActive ? 'default' : 'outline'}
          onClick={onResetFilter}
          className="h-10 px-4 rounded-xl text-xs font-bold"
        >
          Semua Kendaraan ({isAllActive ? totalCount : `${filteredCount}/${totalCount}`})
        </Button>

        <Button
          type="button"
          variant="outline"
          onClick={onExportPdf}
          disabled={filteredCount === 0}
          className="h-10 px-3.5 rounded-xl border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold shadow-2xs gap-1.5"
        >
          <Download className="w-3.5 h-3.5 text-blue-600" />
          <span>Export Rekap</span>
        </Button>
      </div>
    </div>
  );
}
