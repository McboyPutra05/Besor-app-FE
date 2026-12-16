import React, { useState, useRef, useEffect } from 'react';
import { Camera, Upload, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import CustomDropdown from '@/components/dropdown/CustomDropdown';
import { useCameraCapture, CapturedPhoto } from '@/hooks/useCameraCapture';
import CameraStage from './proof-photo/CameraStage';
import PhotoDropzone, { readImageFile } from './proof-photo/PhotoDropzone';
import PhotoPreview from './proof-photo/PhotoPreview';

export interface ProofPhotoData {
  category: string;
  notes: string;
  photoUrl: string;
  timestamp: string;
  source?: 'camera' | 'upload';
  fileName?: string;
}

interface UploadProofPhotoModalProps {
  isOpen: boolean;
  onClose: () => void;
  spkId?: string;
  vehiclePlate?: string;
  onSubmitSuccess: (data: ProofPhotoData) => void;
}

const CATEGORY_OPTIONS = [
  'Sebelum Servis (Kondisi Awal / Rusak)',
  'Proses Pengerjaan (Disassembly)',
  'Komponen Baru Terpasang',
  'Hasil Akhir & Uji QC',
];

export default function UploadProofPhotoModal({
  isOpen,
  onClose,
  spkId = 'SPK-0001',
  vehiclePlate = '-',
  onSubmitSuccess,
}: UploadProofPhotoModalProps) {
  const [mode, setMode] = useState<'camera' | 'upload'>('camera');
  const [category, setCategory] = useState(CATEGORY_OPTIONS[2]);
  const [notes, setNotes] = useState('');
  const [photo, setPhoto] = useState<(CapturedPhoto & { source: 'camera' | 'upload' }) | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isReadingFile, setIsReadingFile] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const nativeCameraRef = useRef<HTMLInputElement | null>(null);
  const camera = useCameraCapture();

  useEffect(() => {
    if (!isOpen) {
      camera.stop();
      camera.clearError();
      setFileError(null);
      setIsReadingFile(false);
    }
  }, [isOpen]);

  const activeError = fileError || camera.error;

  const handleModeChange = (value: string) => {
    const next = value === 'upload' ? 'upload' : 'camera';
    camera.stop();
    camera.clearError();
    setFileError(null);
    setMode(next);
  };

  const handleFilePicked = (file: File | undefined, source: 'camera' | 'upload') => {
    if (!file) return;
    setFileError(null);
    camera.clearError();
    readImageFile(
      file,
      (result) => setPhoto({ ...result, source }),
      (msg) => setFileError(msg),
      setIsReadingFile
    );
  };

  const handleRetake = () => {
    setPhoto(null);
    setFileError(null);
    if (mode === 'camera') camera.start();
    else fileInputRef.current?.click();
  };

  const handleClose = () => {
    camera.stop();
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!photo) {
      setFileError('Ambil gambar atau unggah file foto terlebih dahulu.');
      return;
    }

    onSubmitSuccess({
      category,
      notes: notes.trim() || 'Foto verifikasi fisik pengerjaan mekanik.',
      photoUrl: photo.dataUrl,
      timestamp: `${new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB`,
      source: photo.source,
      fileName: photo.label,
    });
    setPhoto(null);
    setNotes('');
    setFileError(null);
    handleClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="max-w-lg w-[calc(100%-1.5rem)] p-0 border border-slate-200 bg-white shadow-2xl rounded-2xl overflow-visible [&>button]:text-slate-300 [&>button]:hover:text-white [&>button]:hover:bg-slate-800">
        <div className="bg-slate-900 px-5 py-4 text-white flex items-center gap-3 border-b border-slate-800 rounded-t-2xl pr-12">
          <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-blue-400 shrink-0">
            <Camera className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <DialogTitle className="text-base font-bold text-white leading-tight">
                Unggah Foto Bukti Fisik
              </DialogTitle>
              <Badge variant="secondary" className="font-mono text-[11px] bg-slate-800 text-slate-200 border-slate-700">
                {vehiclePlate}
              </Badge>
            </div>
            <p className="text-xs text-slate-300 mt-0.5 truncate">
              {spkId} · Arsip dokumentasi pengerjaan dan BAST pelanggan
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <Tabs value={mode} onValueChange={handleModeChange} className="w-full">
            <TabsList className="grid w-full grid-cols-2 h-11 border border-slate-200">
              <TabsTrigger value="camera" className="gap-2 text-xs font-bold">
                <Camera className="w-4 h-4" aria-hidden="true" />
                Ambil Gambar
              </TabsTrigger>
              <TabsTrigger value="upload" className="gap-2 text-xs font-bold">
                <Upload className="w-4 h-4" aria-hidden="true" />
                Upload File
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <CustomDropdown
            id="proof-photo-category"
            label="Kategori Foto Dokumentasi"
            value={category}
            onChange={setCategory}
            options={CATEGORY_OPTIONS}
            accentColor="blue"
          />

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">
                {photo ? 'Pratinjau Foto Siap Disimpan' : mode === 'camera' ? 'Kamera Langsung Pit' : 'Unggah File Foto'}
              </span>
              {photo && (
                <Badge variant="success" className="text-[11px]">
                  <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                  Terlampir
                </Badge>
              )}
            </div>

            {photo ? (
              <PhotoPreview
                photoUrl={photo.dataUrl}
                label={photo.label}
                category={category}
                vehiclePlate={vehiclePlate}
                retakeLabel={mode === 'camera' ? 'Ambil Ulang' : 'Ganti File'}
                onRetake={handleRetake}
                onClear={() => setPhoto(null)}
              />
            ) : mode === 'camera' ? (
              <CameraStage
                videoRef={camera.videoRef}
                status={camera.status}
                onStart={() => camera.start()}
                onStop={camera.stop}
                onFlip={camera.flip}
                onCapture={() => {
                  const captured = camera.capture();
                  if (captured) setPhoto({ ...captured, source: 'camera' });
                }}
                onOpenNativeCamera={() => nativeCameraRef.current?.click()}
              />
            ) : (
              <PhotoDropzone
                isReading={isReadingFile}
                onSelectFileClick={() => fileInputRef.current?.click()}
                onFileDrop={(file) => handleFilePicked(file, 'upload')}
              />
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                handleFilePicked(e.target.files?.[0], 'upload');
                e.target.value = '';
              }}
              className="sr-only"
              aria-label="Pilih file foto bukti fisik"
            />
            <input
              ref={nativeCameraRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={(e) => {
                handleFilePicked(e.target.files?.[0], 'camera');
                e.target.value = '';
              }}
              className="sr-only"
              aria-label="Ambil foto dengan kamera perangkat"
            />
            <canvas ref={camera.canvasRef} className="hidden" aria-hidden="true" />

            {activeError && (
              <div role="alert" className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="font-semibold leading-snug">{activeError}</p>
                  {mode === 'camera' && (
                    <button
                      type="button"
                      onClick={() => handleModeChange('upload')}
                      className="text-[11px] font-bold text-rose-700 underline cursor-pointer"
                    >
                      Beralih ke Upload File
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          <div>
            <label htmlFor="proof-photo-notes" className="text-xs font-bold text-slate-700 block mb-1.5">
              Catatan Teknis Mekanik (Opsional)
            </label>
            <Input
              id="proof-photo-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Kampas rem lama aus 80%, piringan sudah dibersihkan."
              className="min-h-[44px] text-xs rounded-xl"
            />
          </div>

          <DialogFooter className="pt-3 border-t border-slate-100 flex-row justify-end gap-2">
            <Button type="button" variant="outline" onClick={handleClose} className="min-h-[44px] text-xs font-semibold">
              Batal
            </Button>
            <Button type="submit" disabled={!photo || isReadingFile} className="min-h-[44px] text-xs font-bold">
              Simpan Foto Bukti
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
