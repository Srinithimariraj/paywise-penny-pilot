import { useCallback, useEffect, useRef, useState } from "react";
import jsQR from "jsqr";
import { Camera, CameraOff, Flashlight, ImagePlus, LoaderCircle, ScanLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { parseUpi, type UpiRecipient } from "@/lib/upi";

export function QrScanner({ onScan }: { onScan: (recipient: UpiRecipient) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const frame = useRef(0);
  const generation = useRef(0);
  const upload = useRef<HTMLInputElement>(null);
  const [active, setActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [torchSupported, setTorchSupported] = useState(false);
  const [torch, setTorch] = useState(false);
  const stop = useCallback(() => {
    generation.current++;
    cancelAnimationFrame(frame.current);
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    if (video.current) video.current.srcObject = null;
    setActive(false); setBusy(false); setTorch(false); setTorchSupported(false);
  }, []);
  const accept = useCallback((raw: string) => {
    try { const recipient = parseUpi(raw); stop(); setError(""); onScan(recipient); return true; }
    catch (e) { setError(e instanceof Error ? e.message : "Invalid QR code."); return false; }
  }, [onScan, stop]);
  const start = useCallback(async () => {
    stop(); const attempt = generation.current;
    setBusy(true); setError("");
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("Camera is unavailable. Use a QR image instead.");
      const media = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
      if (generation.current !== attempt) { media.getTracks().forEach((t) => t.stop()); return; }
      stream.current = media;
      const element = video.current;
      if (!element) { stop(); return; }
      element.srcObject = media; await element.play();
      if (generation.current !== attempt) return;
      setActive(true);
      const track = media.getVideoTracks()[0];
      setTorchSupported(Boolean((track?.getCapabilities() as MediaTrackCapabilities & { torch?: boolean })?.torch));
      const canvas = document.createElement("canvas");
      let previous = 0;
      const scan = (time: number) => {
        if (generation.current !== attempt) return;
        if (time - previous > 200 && element.readyState >= 2 && element.videoWidth) {
          previous = time;
          const scale = Math.min(1, 800 / element.videoWidth);
          canvas.width = Math.round(element.videoWidth * scale); canvas.height = Math.round(element.videoHeight * scale);
          const ctx = canvas.getContext("2d", { willReadFrequently: true });
          if (ctx) {
            ctx.drawImage(element, 0, 0, canvas.width, canvas.height);
            const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(image.data, image.width, image.height, { inversionAttempts: "attemptBoth" });
            if (code && accept(code.data)) return;
          }
        }
        frame.current = requestAnimationFrame(scan);
      };
      frame.current = requestAnimationFrame(scan);
    } catch (e) {
      if (generation.current !== attempt) return;
      stop();
      const name = e instanceof DOMException ? e.name : "";
      setError(name === "NotAllowedError" ? "Camera permission was denied. Allow camera access in your browser, or upload a QR image." : name === "NotFoundError" ? "No camera found. Upload a QR image instead." : name === "NotReadableError" ? "The camera is busy. Close other camera apps and retry, or upload an image." : e instanceof Error ? e.message : "Camera could not start.");
    } finally { if (generation.current === attempt) setBusy(false); }
  }, [accept, stop]);
  useEffect(() => { void start(); return stop; }, [start, stop]);
  async function decodeImage(file?: File) {
    if (!file) return;
    stop(); setBusy(true); setError("");
    try {
      if (!file.type.startsWith("image/")) throw new Error("Choose an image containing a UPI QR code.");
      if (file.size > 15 * 1024 * 1024) throw new Error("Choose an image smaller than 15 MB.");
      const bitmap = await createImageBitmap(file);
      try {
        const canvas = document.createElement("canvas");
        const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
        canvas.width = Math.round(bitmap.width * scale); canvas.height = Math.round(bitmap.height * scale);
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) throw new Error("Image processing is unavailable in this browser.");
        ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(image.data, image.width, image.height, { inversionAttempts: "attemptBoth" });
        if (!code) throw new Error("No readable QR code found. Choose a clear, uncropped image.");
        accept(code.data);
      } finally { bitmap.close(); }
    } catch (e) { setError(e instanceof Error ? e.message : "This image could not be opened. Try PNG or JPEG."); }
    finally { setBusy(false); if (upload.current) upload.current.value = ""; }
  }
  async function toggleTorch() {
    const track = stream.current?.getVideoTracks()[0];
    if (!track) return;
    try { await track.applyConstraints({ advanced: [{ torch: !torch } as MediaTrackConstraintSet] }); setTorch(!torch); }
    catch { setError("Flashlight could not be enabled on this camera."); }
  }
  return <>
    <div className="relative mt-6 aspect-[4/3] overflow-hidden rounded-2xl bg-navy text-primary-foreground">
      <video ref={video} muted playsInline aria-label="Live camera preview" className="h-full w-full object-cover" />
      {!active && <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">{busy ? <LoaderCircle className="h-9 w-9 animate-spin" /> : <CameraOff className="h-9 w-9" />}<p className="text-sm">{busy ? "Opening scanner…" : "Camera is stopped"}</p></div>}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center"><div className="aspect-square w-1/2 rounded-xl border-2 border-primary-foreground/80"><ScanLine className="h-full w-full p-6 text-primary-foreground/40" /></div></div>
      {active && <span className="absolute left-4 top-4 rounded-full bg-success px-3 py-1 text-xs font-semibold">Camera live</span>}
    </div>
    <div className="mt-4 flex flex-wrap gap-2">
      <Button variant="outline" onClick={active || busy ? stop : start}>{active || busy ? <CameraOff /> : <Camera />}{active || busy ? "Stop camera" : "Start camera"}</Button>
      {torchSupported && <Button title="Toggle flashlight" aria-label="Toggle flashlight" aria-pressed={torch} size="icon" variant={torch ? "default" : "outline"} onClick={toggleTorch}><Flashlight /></Button>}
      <Button onClick={() => upload.current?.click()} disabled={busy}><ImagePlus />Upload QR image</Button>
      <input ref={upload} type="file" accept="image/*" className="hidden" aria-label="Upload QR image" onChange={(e) => void decodeImage(e.target.files?.[0])} />
    </div>
    {busy && <p role="status" className="mt-3 text-sm text-muted-foreground">Processing…</p>}
    {error && <p role="alert" className="mt-4 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
  </>;
}