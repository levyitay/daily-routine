import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Upload,
  RefreshCw,
  Check,
  X,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { DEFAULT_AVATAR_PRESETS } from '../data/defaultRoutines';

interface CameraModalProps {
  isOpen: boolean;
  currentImageUrl: string;
  onClose: () => void;
  onCaptureImage: (dataUrl: string) => void;
  title?: string;
}

/**
 * Resizes and center-crops an image/video source to a crisp 320x320 square JPEG data URL
 * so localStorage never overflows.
 */
function cropToSquareDataUrl(
  source: HTMLVideoElement | HTMLImageElement,
  sourceWidth: number,
  sourceHeight: number,
  mirrorHorizontal = false
): string {
  const canvas = document.createElement('canvas');
  const size = 320;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const minSide = Math.min(sourceWidth, sourceHeight);
  const sx = (sourceWidth - minSide) / 2;
  const sy = (sourceHeight - minSide) / 2;

  if (mirrorHorizontal) {
    ctx.translate(size, 0);
    ctx.scale(-1, 1);
  }

  ctx.drawImage(source, sx, sy, minSide, minSide, 0, 0, size, size);
  return canvas.toDataURL('image/jpeg', 0.86);
}

export const CameraModal: React.FC<CameraModalProps> = ({
  isOpen,
  currentImageUrl,
  onClose,
  onCaptureImage,
  title = 'Take or Upload Picture',
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const nativeCameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [cameraActive, setCameraActive] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>(currentImageUrl);

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    setVideoReady(false);
  };

  const attachStreamToVideo = async (stream: MediaStream) => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    videoEl.srcObject = stream;
    try {
      await videoEl.play();
      setVideoReady(true);
    } catch (err) {
      console.warn('[CameraModal] video.play() warning:', err);
    }
  };

  const startCamera = async (
    mode: 'user' | 'environment',
    openNativeFallbackOnFail = false
  ) => {
    stopStream();
    setCameraError(null);

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      if (openNativeFallbackOnFail && nativeCameraInputRef.current) {
        nativeCameraInputRef.current.click();
      }
      setCameraError(
        'Live camera preview requires localhost or HTTPS. Tap "Phone Camera" below to snap a photo!'
      );
      return;
    }

    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: mode },
            width: { ideal: 640 },
            height: { ideal: 640 },
          },
          audio: false,
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
      }

      streamRef.current = stream;
      setCameraActive(true);
      await attachStreamToVideo(stream);
    } catch (err) {
      console.error('[CameraModal] Failed to access camera:', err);
      if (openNativeFallbackOnFail && nativeCameraInputRef.current) {
        nativeCameraInputRef.current.click();
      }
      setCameraError(
        'Could not start live camera. Tap "Phone Camera" or "Upload Photo" below!'
      );
      setCameraActive(false);
    }
  };

  useEffect(() => {
    if (cameraActive && streamRef.current && videoRef.current) {
      if (videoRef.current.srcObject !== streamRef.current) {
        attachStreamToVideo(streamRef.current);
      }
    }
  }, [cameraActive]);

  useEffect(() => {
    if (isOpen) {
      setPreviewUrl(currentImageUrl);
      startCamera(facingMode, false);
    } else {
      stopStream();
    }
    return () => {
      stopStream();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSnapPhoto = () => {
    const video = videoRef.current;
    if (!video) return;
    const width = video.videoWidth || video.clientWidth || 320;
    const height = video.videoHeight || video.clientHeight || 320;
    const dataUrl = cropToSquareDataUrl(
      video,
      width,
      height,
      facingMode === 'user'
    );
    if (dataUrl) {
      setPreviewUrl(dataUrl);
      stopStream();
    }
  };

  const handleFlipCamera = () => {
    const nextMode = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(nextMode);
    startCamera(nextMode, false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const cropped = cropToSquareDataUrl(
        img,
        img.naturalWidth || img.width,
        img.naturalHeight || img.height,
        false
      );
      URL.revokeObjectURL(objectUrl);
      if (cropped) {
        setPreviewUrl(cropped);
        setCameraError(null);
        stopStream();
      }
    };
    img.onerror = (err) => {
      console.error('[CameraModal] Failed to load selected image file:', err);
      URL.revokeObjectURL(objectUrl);
      setCameraError('Could not load that image file. Please try another photo.');
    };
    img.src = objectUrl;
    e.target.value = '';
  };

  const handleConfirm = () => {
    // If the user clicks "Use This Picture" while the live camera is still streaming,
    // automatically snap the current frame from the live video!
    if (cameraActive && videoRef.current && videoReady) {
      const video = videoRef.current;
      const width = video.videoWidth || video.clientWidth || 320;
      const height = video.videoHeight || video.clientHeight || 320;
      const snapped = cropToSquareDataUrl(
        video,
        width,
        height,
        facingMode === 'user'
      );
      if (snapped) {
        onCaptureImage(snapped);
        stopStream();
        onClose();
        return;
      }
    }

    onCaptureImage(previewUrl);
    stopStream();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="bg-white rounded-[2rem] max-w-md w-full p-5 sm:p-6 shadow-2xl border-4 border-amber-200 animate-pop-check max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold font-display text-slate-900 flex items-center gap-2">
            <Camera className="w-6 h-6 text-amber-500" />
            <span>{title}</span>
          </h3>
          <button
            type="button"
            onClick={() => {
              stopStream();
              onClose();
            }}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Circular Camera Viewfinder / Photo Preview */}
        <div className="relative mx-auto w-52 h-52 sm:w-60 sm:h-60 rounded-full overflow-hidden border-4 border-amber-400 shadow-inner bg-slate-900 flex items-center justify-center mb-4">
          <video
            ref={videoRef}
            playsInline
            muted
            autoPlay
            onLoadedMetadata={() => {
              videoRef.current?.play().catch(() => {});
              setVideoReady(true);
            }}
            className={`w-full h-full object-cover transition-opacity duration-200 ${
              facingMode === 'user' ? 'scale-x-[-1]' : ''
            } ${
              cameraActive
                ? 'opacity-100 relative z-10'
                : 'opacity-0 pointer-events-none absolute inset-0'
            }`}
          />
          {!cameraActive && (
            <img
              src={previewUrl}
              alt="Selected preview"
              className="w-full h-full object-cover relative z-10"
            />
          )}
        </div>

        {/* Camera Notice Banner */}
        {cameraError && (
          <div className="mb-3 p-2.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>{cameraError}</span>
          </div>
        )}

        {/* Hidden Inputs for Native Mobile Camera & Photo Gallery */}
        <input
          ref={nativeCameraInputRef}
          type="file"
          accept="image/*"
          capture="user"
          onChange={handleFileChange}
          className="hidden"
        />
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        {/* Camera Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
          {cameraActive ? (
            <>
              <button
                type="button"
                onClick={handleSnapPhoto}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-500 hover:to-orange-500 text-slate-950 font-bold text-sm sm:text-base shadow-md cursor-pointer"
              >
                <Camera className="w-5 h-5" />
                <span>Snap Photo!</span>
              </button>
              <button
                type="button"
                onClick={handleFlipCamera}
                className="p-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
                title="Switch Front/Back Camera"
              >
                <RefreshCw className="w-5 h-5" />
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => startCamera(facingMode, true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold text-xs sm:text-sm shadow-xs cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              <span>Retake Live Photo</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => nativeCameraInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-xs sm:text-sm cursor-pointer"
          >
            <Camera className="w-4 h-4" />
            <span>Phone Camera</span>
          </button>

          <button
            type="button"
            onClick={() => galleryInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-bold text-xs sm:text-sm cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Photo</span>
          </button>
        </div>

        {/* Fun Illustrated Avatar Presets */}
        <div className="mb-4">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Or pick a cute character avatar</span>
          </div>
          <div className="grid grid-cols-4 gap-2.5">
            {DEFAULT_AVATAR_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  stopStream();
                  setPreviewUrl(preset.url);
                }}
                className={`p-1 rounded-2xl border-2 transition-all cursor-pointer ${
                  previewUrl === preset.url && !cameraActive
                    ? 'border-amber-400 bg-amber-50 scale-105'
                    : 'border-slate-200 hover:border-amber-300'
                }`}
              >
                <img
                  src={preset.url}
                  alt={preset.label}
                  className="w-full aspect-square rounded-xl object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Save Photo Confirmation */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => {
              stopStream();
              onClose();
            }}
            className="px-4 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-base shadow-md cursor-pointer"
          >
            <Check className="w-5 h-5" />
            <span>Use This Picture</span>
          </button>
        </div>
      </div>
    </div>
  );
};
