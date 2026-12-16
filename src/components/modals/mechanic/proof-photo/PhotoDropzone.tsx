import React, { useState } from 'react';
import { Upload, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CapturedPhoto } from '@/hooks/useCameraCapture';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function readImageFile(
  file: File,
  onSuccess: (photo: CapturedPhoto) => void,
  onError: (message: string) => void,
  onLoadingChange?: (loading: boolean) => void
) {
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    onError('Format file tidak didukung. Pilih gambar JPG, PNG, atau WEBP.');
    return;
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    onError(`Ukuran file terlalu besar (${formatFileSize(file.size)}). Batas maksimal 5 MB.`);
    return;
  }

  onLoadingChange?.(true);
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      onSuccess({ dataUrl: reader.result, label: `${file.name} (${formatFileSize(file.size)})` });
    }
    onLoadingChange?.(false);
  };
  reader.onerror = () => {
    onError('Gagal membaca file gambar. Coba pilih file lain.');
    onLoadingChange?.(false);
  };
  reader.readAsDataURL(file);
}

interface PhotoDropzoneProps {
  isReading: boolean;
  onSelectFileClick: () => void;
  onFileDrop: (file: File) => void;
}

export default function PhotoDropzone({
  isReading,
  onSelectFileClick,
  onFileDrop,
}: PhotoDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) onFileDrop(file);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`rounded-xl border-2 border-dashed aspect-video flex flex-col items-center justify-center p-6 text-center transition-colors ${
        isDragging ? 'border-blue-600 bg-blue-50' : 'border-slate-300 bg-slate-50 hover:border-slate-400'
      }`}
    >
      {isReading ? (
        <div className="flex flex-col items-center gap-2 text-slate-700">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600" aria-hidden="true" />
          <span className="text-xs font-semibold">Memuat pratinjau file gambar...</span>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 text-slate-700 flex items-center justify-center shadow-2xs">
            <Upload className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-bold text-slate-900">Tarik dan lepas foto di sini</p>
            <p className="text-[11px] text-slate-600">Mendukung JPG, PNG, atau WEBP (maksimal 5 MB)</p>
          </div>
          <Button type="button" variant="outline" onClick={onSelectFileClick} className="min-h-[44px] text-xs font-bold">
            Pilih File Gambar
          </Button>
        </div>
      )}
    </div>
  );
}
