import React from 'react';
import { Camera, SwitchCamera, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CameraStatus } from '@/hooks/useCameraCapture';

interface CameraStageProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  status: CameraStatus;
  onStart: () => void;
  onStop: () => void;
  onFlip: () => void;
  onCapture: () => void;
  onOpenNativeCamera: () => void;
}

export default function CameraStage({
  videoRef,
  status,
  onStart,
  onStop,
  onFlip,
  onCapture,
  onOpenNativeCamera,
}: CameraStageProps) {
  return (
    <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-950 aspect-video relative flex items-center justify-center">
      {status === 'active' && (
        <>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            width={640}
            height={360}
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={onFlip}
              aria-label="Ganti kamera depan atau belakang"
              className="min-h-[44px] bg-slate-900/85 hover:bg-slate-900 text-white border border-white/20 text-xs"
            >
              <SwitchCamera aria-hidden="true" />
              <span className="hidden sm:inline">Balik</span>
            </Button>

            <Button type="button" onClick={onCapture} className="min-h-[44px] px-5 text-xs font-bold shadow-lg">
              <Camera aria-hidden="true" />
              <span>Jepret Foto</span>
            </Button>

            <Button
              type="button"
              variant="secondary"
              onClick={onStop}
              className="min-h-[44px] bg-slate-900/85 hover:bg-slate-900 text-slate-200 border border-white/20 text-xs"
            >
              Matikan
            </Button>
          </div>
        </>
      )}

      {status === 'starting' && (
        <div className="flex flex-col items-center gap-2 p-6 text-center text-slate-200">
          <Loader2 className="w-7 h-7 animate-spin text-blue-400" aria-hidden="true" />
          <p className="text-xs font-semibold">Menghubungkan ke kamera perangkat...</p>
          <p className="text-[11px] text-slate-400">Izinkan akses kamera pada pop-up browser jika diminta.</p>
        </div>
      )}

      {(status === 'idle' || status === 'error') && (
        <div className="flex flex-col items-center gap-3 p-6 text-center">
          <div className="w-11 h-11 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 flex items-center justify-center">
            <Camera className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-bold text-white">Belum ada foto diambil</p>
            <p className="text-[11px] text-slate-300 max-w-xs">
              Nyalakan kamera untuk memotret komponen dari pit, atau buka kamera bawaan perangkat.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <Button type="button" onClick={onStart} className="min-h-[44px] text-xs font-bold">
              <Camera aria-hidden="true" />
              <span>Aktifkan Kamera</span>
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={onOpenNativeCamera}
              className="min-h-[44px] bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 text-xs"
            >
              Kamera Perangkat
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
