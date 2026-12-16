import React from 'react';
import { RefreshCw, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PhotoPreviewProps {
  photoUrl: string;
  label: string;
  category: string;
  vehiclePlate: string;
  retakeLabel: string;
  onRetake: () => void;
  onClear: () => void;
}

export default function PhotoPreview({
  photoUrl,
  label,
  category,
  vehiclePlate,
  retakeLabel,
  onRetake,
  onClear,
}: PhotoPreviewProps) {
  return (
    <div className="space-y-2.5">
      <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-950 aspect-video">
        <img
          src={photoUrl}
          alt={`Bukti fisik ${category} untuk ${vehiclePlate}`}
          width={640}
          height={360}
          className="w-full h-full object-cover"
        />
        <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between gap-2">
          <span className="bg-slate-950/85 text-white text-[11px] font-mono px-2.5 py-1 rounded-md truncate max-w-[60%]">
            {label}
          </span>
          <span className="bg-slate-950/85 text-white text-[11px] font-semibold px-2.5 py-1 rounded-md truncate">
            {category}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button type="button" variant="outline" onClick={onRetake} className="flex-1 min-h-[44px] text-xs font-bold">
          <RefreshCw aria-hidden="true" />
          <span>{retakeLabel}</span>
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onClear}
          className="min-h-[44px] text-xs font-bold border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 hover:text-rose-800"
        >
          <Trash2 aria-hidden="true" />
          <span>Hapus</span>
        </Button>
      </div>
    </div>
  );
}
