'use client';

import { useEffect, useRef, useState } from 'react';
import { firstIsbn } from '@/lib/barcode';
import { ZXING_WASM_URL } from '@/lib/zxing';

const SCAN_INTERVAL_MS = 200;

type Detector = { detect(source: HTMLVideoElement): Promise<{ rawValue: string }[]> };

async function createDetector(): Promise<Detector> {
  if ('BarcodeDetector' in window) {
    const Native = (
      window as unknown as {
        BarcodeDetector: (new (o: object) => Detector) & {
          getSupportedFormats?: () => Promise<string[]>;
        };
      }
    ).BarcodeDetector;
    // Some builds expose BarcodeDetector without any format: it would never read.
    const formats = (await Native.getSupportedFormats?.()) ?? [];
    if (formats.includes('ean_13')) return new Native({ formats: ['ean_13'] });
  }
  const { BarcodeDetector, prepareZXingModule } = await import('barcode-detector/ponyfill');
  await prepareZXingModule({
    overrides: {
      locateFile: (path: string, prefix: string) =>
        path.endsWith('.wasm') ? ZXING_WASM_URL : prefix + path,
    },
    fireImmediately: true,
  });
  return new BarcodeDetector({ formats: ['ean_13'] });
}

const READER_FAILED =
  'Le lecteur de code-barres n’a pas pu démarrer. Vous pouvez toujours chercher par titre ou ISBN.';
const MAX_FAILURES = 20;

export function BarcodeScanner({
  onIsbn,
  onClose,
}: {
  onIsbn: (isbn13: string) => void;
  onClose: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const onIsbnRef = useRef(onIsbn);
  const onCloseRef = useRef(onClose);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    onIsbnRef.current = onIsbn;
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    // Focus goes back where it was (the scan button) when the scanner closes.
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onCloseRef.current();
      // « Fermer » is the dialog's only control: Tab stays on it.
      if (e.key === 'Tab') {
        e.preventDefault();
        closeRef.current?.focus();
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      previous?.focus();
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let stream: MediaStream | null = null;

    function stopStream() {
      stream?.getTracks().forEach((track) => track.stop());
      stream = null;
    }

    async function start() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        });
      } catch (err) {
        if (cancelled) return;
        const denied =
          err instanceof DOMException &&
          (err.name === 'NotAllowedError' || err.name === 'SecurityError');
        setError(
          denied
            ? 'L’accès à la caméra a été refusé. Vous pouvez toujours chercher par titre ou ISBN.'
            : 'La caméra n’est pas disponible.'
        );
        return;
      }
      if (cancelled) {
        stopStream();
        return;
      }

      try {
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        const detector = await createDetector();
        await video.play();
        // detect() throws InvalidStateError until the video has a frame.
        if (video.readyState < 2) {
          await new Promise<void>((resolve) =>
            video.addEventListener('loadeddata', () => resolve(), { once: true })
          );
        }
        // Loads the reader now, so a failure shows instead of a camera that never reads.
        await detector.detect(video);

        let failures = 0;
        const scan = async () => {
          if (cancelled) return;
          let isbn: string | null = null;
          try {
            if (video.readyState >= 2) {
              isbn = firstIsbn((await detector.detect(video)).map((code) => code.rawValue));
            }
            failures = 0;
          } catch {
            // A frame that can't be read is skipped; the next one may work.
            failures += 1;
          }
          if (cancelled) return;
          if (failures >= MAX_FAILURES) {
            cancelled = true;
            stopStream();
            setError(READER_FAILED);
            return;
          }
          if (isbn) {
            cancelled = true;
            navigator.vibrate?.(100);
            stopStream();
            onIsbnRef.current(isbn);
            return;
          }
          timer = setTimeout(scan, SCAN_INTERVAL_MS);
        };
        void scan();
      } catch {
        if (cancelled) return;
        stopStream();
        setError(READER_FAILED);
      }
    }

    void start();

    return () => {
      cancelled = true;
      clearTimeout(timer);
      stopStream();
    };
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Scanner un code-barres"
      className="fixed inset-0 z-50 flex flex-col bg-black text-white"
    >
      <div className="relative flex-1 overflow-hidden">
        <video
          ref={videoRef}
          playsInline
          muted
          className="absolute inset-0 h-full w-full object-cover"
        />
        {!error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
            <div className="h-40 w-[80%] max-w-sm rounded-lg border-2 border-white/90" />
            <p className="px-4 text-center text-sm">Placez le code-barres du livre dans le cadre.</p>
          </div>
        )}
        {error && (
          <p role="alert" className="absolute inset-x-0 top-1/3 px-6 text-center">
            {error}
          </p>
        )}
      </div>
      <div className="flex justify-center p-4">
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="rounded bg-white px-6 py-2 font-medium text-black hover:bg-white/90"
        >
          Fermer
        </button>
      </div>
    </div>
  );
}
