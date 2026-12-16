import { useState, useRef, useEffect, useCallback } from 'react';

export type CameraStatus = 'idle' | 'starting' | 'active' | 'error';

export interface CapturedPhoto {
  dataUrl: string;
  label: string;
}

export function useCameraCapture() {
  const [status, setStatus] = useState<CameraStatus>('idle');
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [error, setError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setStatus('idle');
  }, []);

  const start = useCallback(
    async (requestedFacing: 'environment' | 'user' = facingMode) => {
      setError(null);
      if (!navigator.mediaDevices?.getUserMedia) {
        setStatus('error');
        setError('Browser tidak mendukung akses kamera langsung. Gunakan kamera perangkat atau tab Upload File.');
        return;
      }

      stop();
      setStatus('starting');

      try {
        streamRef.current = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: requestedFacing }, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
        setStatus('active');
      } catch (err: unknown) {
        setStatus('error');
        const name = err instanceof DOMException ? err.name : '';
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
          setError('Izin kamera ditolak. Aktifkan izin di browser atau beralih ke tab Upload File.');
        } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
          setError('Kamera tidak terdeteksi di perangkat ini. Gunakan tab Upload File.');
        } else {
          setError('Gagal menyalakan kamera. Coba lagi atau unggah foto dari penyimpanan perangkat.');
        }
      }
    },
    [facingMode, stop]
  );

  // Attach MediaStream after the video element mounts in active state.
  useEffect(() => {
    if (status === 'active' && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [status]);

  useEffect(() => stop, [stop]);

  const flip = useCallback(() => {
    const next = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(next);
    if (status === 'active') start(next);
  }, [facingMode, status, start]);

  const capture = useCallback((): CapturedPhoto | null => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.videoWidth === 0) {
      setError('Stream kamera belum siap. Tunggu sebentar lalu jepret ulang.');
      return null;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
    const label = `Kamera Pit (${canvas.width}x${canvas.height})`;
    stop();
    return { dataUrl, label };
  }, [stop]);

  return { videoRef, canvasRef, status, error, clearError: () => setError(null), start, stop, flip, capture };
}
