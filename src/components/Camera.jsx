import React, { useState, useRef, useEffect } from "react";
import CoolDown from "./CoolDown";
import Icon from "./Icon";

const PRE_ROLL_SECONDS = 3;

const pickVideoMime = () => {
  if (typeof MediaRecorder === "undefined") return "";
  const candidates = [
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8",
    "video/webm",
    "video/mp4",
  ];
  return candidates.find((type) => MediaRecorder.isTypeSupported?.(type)) ?? "";
};

export default function Camera({
  onCapture,
  cooldownMs = 5000,
  countdownSeconds = 3,
  sessionTotal = 1,
  sessionTaken = 0,
  onCancelSession,
}) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const countdownRef = useRef(null);
  const preRollRef = useRef(null);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const recordStartRef = useRef(0);
  const skipAutoRef = useRef(false);
  // Set when the user cancels a round: blocks the cooldown auto-continue so a
  // cancelled round can never restart itself.
  const cancelledRef = useRef(false);
  const [facing, setFacing] = useState("user");
  const facingRef = useRef("user");
  facingRef.current = facing;
  const [countdown, setCountdown] = useState(null);
  const [preRollLeft, setPreRollLeft] = useState(0);
  const [cooldownLeft, setCooldownLeft] = useState(0);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(null);
  const [videoSupported, setVideoSupported] = useState(true);

  const cooldownSeconds = Math.max(1, Math.ceil(cooldownMs / 1000));
  const remaining = Math.max(0, sessionTotal - sessionTaken);

  // Keep the latest values in refs so the interval/effect closures below
  // never read stale props (the camera keeps running between auto shots).
  const remainingRef = useRef(remaining);
  remainingRef.current = remaining;
  const takenRef = useRef(sessionTaken);
  takenRef.current = sessionTaken;
  const sessionTotalRef = useRef(sessionTotal);
  sessionTotalRef.current = sessionTotal;

  /* ---------------- camera stream ---------------- */

  useEffect(() => {
    let active = true;
    navigator.mediaDevices
      .getUserMedia({
        video: {
          facingMode: facing,
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      })
      .then((s) => {
        if (!active) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = s;
        if (videoRef.current) videoRef.current.srcObject = s;
        setReady(true);
      })
      .catch(() => {
        if (!active) return;
        setError("Camera access denied. Please allow camera permission.");
      });

    return () => {
      active = false;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, [facing]);

  // Stop timers/recording when the camera unmounts (round finished / cancelled).
  useEffect(
    () => () => {
      clearInterval(countdownRef.current);
      clearInterval(preRollRef.current);
      const recorder = recorderRef.current;
      if (recorder && recorder.state !== "inactive") {
        try {
          recorder.onstop = null;
          recorder.stop();
        } catch (e) {
          /* ignore */
        }
      }
      recorderRef.current = null;
      chunksRef.current = [];
    },
    []
  );

  /* ---------------- cooldown + auto-continue ---------------- */

  useEffect(() => {
    if (cooldownLeft <= 0) {
      // The user tapped the shutter to skip the wait — do not double-start.
      if (skipAutoRef.current) {
        skipAutoRef.current = false;
        return;
      }
      // Cooldown finished mid-round: automatically start the next shot.
      if (cancelledRef.current) return;
      if (
        takenRef.current > 0 &&
        remainingRef.current > 0 &&
        countdownRef.current === null &&
        preRollRef.current === null
      ) {
        startPreRollThenCountdown();
      }
      return;
    }
    const id = setInterval(() => setCooldownLeft((c) => c - 1), 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cooldownLeft]);

  /* ---------------- video recording ---------------- */

  const stopRecorder = () =>
    new Promise((resolve) => {
      const recorder = recorderRef.current;
      if (!recorder || recorder.state === "inactive") {
        recorderRef.current = null;
        chunksRef.current = [];
        recordStartRef.current = 0;
        resolve(null);
        return;
      }
      recorder.onstop = () => {
        const mime = recorder.mimeType || pickVideoMime() || "video/webm";
        const blob = chunksRef.current.length
          ? new Blob(chunksRef.current, { type: mime })
          : null;
        const durationMs = recordStartRef.current
          ? Date.now() - recordStartRef.current
          : 0;
        chunksRef.current = [];
        recorderRef.current = null;
        recordStartRef.current = 0;
        if (!blob || blob.size === 0) {
          resolve(null);
          return;
        }
        resolve({
          videoBlob: blob,
          videoUrl: URL.createObjectURL(blob),
          videoMime: mime,
          videoDurationMs: durationMs,
        });
      };
      try {
        recorder.stop();
      } catch (e) {
        recorderRef.current = null;
        chunksRef.current = [];
        recordStartRef.current = 0;
        resolve(null);
      }
    });

  const startRecorder = () => {
    if (recorderRef.current) return true;
    const stream = streamRef.current;
    if (!stream || typeof MediaRecorder === "undefined") {
      setVideoSupported(false);
      return false;
    }
    const mime = pickVideoMime();
    try {
      const recorder = mime
        ? new MediaRecorder(stream, { mimeType: mime })
        : new MediaRecorder(stream);
      chunksRef.current = [];
      recordStartRef.current = Date.now();
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.start(250);
      recorderRef.current = recorder;
      setVideoSupported(true);
      return true;
    } catch (e) {
      console.warn("Video recording unavailable:", e);
      setVideoSupported(false);
      recorderRef.current = null;
      chunksRef.current = [];
      recordStartRef.current = 0;
      return false;
    }
  };

  /* ---------------- actions ---------------- */

  const takePhoto = async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext("2d");

    // mirror for selfie view
    if (facingRef.current === "user") {
      ctx.save();
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      ctx.restore();
    } else {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    }

    const dataURL = canvas.toDataURL("image/png");
    const clip = await stopRecorder();
    onCapture({
      src: dataURL,
      videoBlob: clip?.videoBlob ?? null,
      videoUrl: clip?.videoUrl ?? null,
      videoMime: clip?.videoMime ?? null,
      videoDurationMs: clip?.videoDurationMs ?? 0,
    });
    const shotsAfter = takenRef.current + 1;
    const hasNext = shotsAfter < sessionTotalRef.current;
    if (hasNext) {
      // Start recording prep for the next pose during cooldown.
      startRecorder();
      setCooldownLeft(cooldownSeconds);
    } else {
      setCooldownLeft(0);
    }
  };

  function startCountdown() {
    cancelledRef.current = false;
    clearInterval(countdownRef.current);
    let n = countdownSeconds;
    setCountdown(n);
    countdownRef.current = setInterval(() => {
      n -= 1;
      if (n <= 0) {
        clearInterval(countdownRef.current);
        countdownRef.current = null;
        setCountdown(null);
        void takePhoto();
      } else {
        setCountdown(n);
      }
    }, 1000);
  }

  function startPreRollThenCountdown() {
    if (cancelledRef.current) return;
    clearInterval(preRollRef.current);
    clearInterval(countdownRef.current);
    setCountdown(null);
    // Start recording now so the pre-roll seconds are included in the clip.
    startRecorder();
    let n = PRE_ROLL_SECONDS;
    setPreRollLeft(n);
    preRollRef.current = setInterval(() => {
      n -= 1;
      if (n <= 0) {
        clearInterval(preRollRef.current);
        preRollRef.current = null;
        setPreRollLeft(0);
        startCountdown();
      } else {
        setPreRollLeft(n);
      }
    }, 1000);
  }

  const handleShutter = () => {
    if (!ready) return;
    // Tap during countdown/pre-roll = skip the wait and shoot right now.
    if (countdownRef.current !== null || preRollRef.current !== null) {
      clearInterval(countdownRef.current);
      countdownRef.current = null;
      clearInterval(preRollRef.current);
      preRollRef.current = null;
      setCountdown(null);
      setPreRollLeft(0);
      void takePhoto();
      return;
    }
    // Tap during cooldown = skip the wait and go to pre-roll/countdown.
    if (cooldownLeft > 0) {
      skipAutoRef.current = true;
      setCooldownLeft(0);
    }
    startPreRollThenCountdown();
  };

  const flip = () => {
    if (cooldownLeft > 0 || countdown !== null || preRollLeft > 0) return;
    setFacing((f) => (f === "user" ? "environment" : "user"));
  };

  const cancelSession = () => {
    cancelledRef.current = true;
    clearInterval(countdownRef.current);
    countdownRef.current = null;
    clearInterval(preRollRef.current);
    preRollRef.current = null;
    setCountdown(null);
    setPreRollLeft(0);
    setCooldownLeft(0);
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      try {
        recorder.onstop = null;
        recorder.stop();
      } catch (e) {
        /* ignore */
      }
    }
    recorderRef.current = null;
    chunksRef.current = [];
    recordStartRef.current = 0;
    onCancelSession?.();
  };

  /* ---------------- render ---------------- */

  if (error) {
    return (
      <div className="w-full max-w-2xl mx-auto aspect-video bg-cream-200 rounded-3xl border-2 border-ink shadow-sticker flex flex-col items-center justify-center text-center p-6">
        <span className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white border-2 border-ink text-pink-500 mb-4">
          <Icon name="camera" size={26} />
        </span>
        <p className="text-ink font-extrabold mb-1">Camera not available</p>
        <p className="text-ink-500 text-sm font-semibold mb-5">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="px-5 py-2.5 bg-pink-500 text-white font-extrabold rounded-2xl border-2 border-ink shadow-sticker hover:-translate-y-0.5 active:translate-y-0 transition-all text-sm"
        >
          Retry
        </button>
      </div>
    );
  }

  // A round is "in progress" from the first pre-roll/countdown until the last shot.
  const inSession = sessionTaken > 0 || countdown !== null || preRollLeft > 0;

  return (
    <div className="w-full flex flex-col items-center">
      {/* round progress — only when the user picked more than one pic */}
      {sessionTotal > 1 && (
        <div className="w-full max-w-2xl mb-4">
          <div className="flex items-center justify-between text-xs font-extrabold text-ink mb-2">
            <span className="flex items-center gap-1.5">
              <Icon
                name={inSession ? "camera" : "film"}
                size={15}
                className="text-pink-500"
              />
              {inSession
                ? `Shot ${Math.min(sessionTaken + 1, sessionTotal)} of ${sessionTotal}`
                : `Ready — ${sessionTotal} pics this round`}
            </span>
            {inSession && (
              <button
                onClick={cancelSession}
                className="text-ink-500 hover:text-pink-600 font-extrabold transition flex items-center gap-1"
              >
                <Icon name="close" size={13} strokeWidth={2.4} />
                Cancel round
              </button>
            )}
          </div>
          <div className="flex gap-1.5">
            {Array.from({ length: sessionTotal }).map((_, i) => (
              <div
                key={i}
                className={`h-2.5 flex-1 rounded-full border-2 border-ink transition-colors ${
                  i < sessionTaken ? "bg-pink-500" : "bg-white"
                }`}
              />
            ))}
          </div>
        </div>
      )}

      {/* polaroid-style viewfinder */}
      <div className="w-full max-w-2xl bg-white rounded-3xl border-2 border-ink shadow-sticker-lg p-3 pb-5 rotate-[-0.4deg]">
        <div className="relative w-full aspect-video bg-ink rounded-2xl overflow-hidden border-2 border-ink">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
          />
          <canvas ref={canvasRef} className="hidden" />

          {preRollLeft > 0 && countdown === null && (
            <button
              type="button"
              onClick={handleShutter}
              className="absolute inset-0 flex items-center justify-center bg-ink/35 cursor-pointer"
              title="Shoot now!"
            >
              <span className="flex flex-col items-center gap-3">
                <span className="flex items-center justify-center w-32 h-32 rounded-full bg-butter border-[3px] border-white shadow-sticker-lg">
                  <span
                    key={`pre-${preRollLeft}`}
                    className="font-display text-6xl text-ink animate-pop leading-none"
                  >
                    {preRollLeft}
                  </span>
                </span>
                <span className="text-white text-xs font-extrabold bg-ink/50 px-3 py-1 rounded-full border border-white/30">
                  Get ready… tap to shoot now
                </span>
              </span>
            </button>
          )}

          {countdown !== null && (
            <button
              type="button"
              onClick={handleShutter}
              className="absolute inset-0 flex items-center justify-center bg-ink/40 cursor-pointer"
              title="Shoot now!"
            >
              <span className="flex flex-col items-center gap-3">
                <span className="flex items-center justify-center w-32 h-32 rounded-full bg-pink-500 border-[3px] border-white shadow-sticker-lg">
                  <span
                    key={countdown}
                    className="font-display text-7xl text-white animate-pop leading-none"
                  >
                    {countdown}
                  </span>
                </span>
                <span className="text-white text-xs font-extrabold bg-ink/50 px-3 py-1 rounded-full border border-white/30">
                  Tap to shoot now
                </span>
              </span>
            </button>
          )}

          {cooldownLeft > 0 && (
            <div className="absolute inset-0 flex items-center justify-center bg-ink/60 backdrop-blur-sm pointer-events-none">
              <CoolDown
                seconds={cooldownLeft}
                size={140}
                total={cooldownSeconds}
              />
            </div>
          )}

          {/* controls */}
          <div className="absolute bottom-4 left-0 right-0 flex items-center justify-center gap-5">
            <button
              onClick={flip}
              disabled={cooldownLeft > 0 || countdown !== null || preRollLeft > 0}
              className="w-12 h-12 rounded-full bg-white text-ink border-2 border-ink shadow-sticker flex items-center justify-center hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-40"
              title="Flip camera"
            >
              <Icon name="flip" size={20} />
            </button>
            <button
              onClick={handleShutter}
              disabled={!ready}
              className="w-20 h-20 rounded-full bg-pink-500 text-white border-[3px] border-white shadow-sticker-lg hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              title={
                countdown !== null || preRollLeft > 0
                  ? "Shoot now!"
                  : cooldownLeft > 0
                  ? "Skip the wait — shoot now!"
                  : `Take photo (${countdownSeconds}s timer + ${PRE_ROLL_SECONDS}s prep)`
              }
            >
              <Icon name="camera" size={30} strokeWidth={2} />
            </button>
            <div className="w-12" />
          </div>
        </div>

        {/* polaroid chin */}
        <p className="text-xs text-ink-500 font-bold text-center mt-3 flex items-center justify-center gap-1.5">
          <Icon name="timer" size={13} className="text-pink-500" />
          {sessionTotal > 1
            ? `${PRE_ROLL_SECONDS}s prep + ${countdownSeconds}s timer bago bawat shot · tap to shoot now · may video clip bawat shot`
            : `${PRE_ROLL_SECONDS}s prep + ${countdownSeconds}s timer before each shot · tap to shoot now`}
          {!videoSupported ? " · video unavailable (photo only)" : ""}
        </p>
      </div>
    </div>
  );
}
