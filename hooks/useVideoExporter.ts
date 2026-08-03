"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { VideoExportConfig, VideoExportRuntime } from "@/types/videoExport";

type RecorderResources = {
  recorder: MediaRecorder;
  sourceStream: MediaStream;
  canvasStream: MediaStream;
  video: HTMLVideoElement;
  animationFrame: number;
  startTimer: number;
  chunks: Blob[];
  extension: "mp4" | "webm";
  config: VideoExportConfig;
};

type DisplayMediaOptions = DisplayMediaStreamOptions & {
  preferCurrentTab?: boolean;
  selfBrowserSurface?: "include" | "exclude";
  surfaceSwitching?: "include" | "exclude";
};

type DisplayVideoConstraints = MediaTrackConstraints & {
  displaySurface?: "browser" | "window" | "monitor";
  cursor?: "always" | "motion" | "never";
};

const MIME_CANDIDATES = [
  { type: "video/mp4;codecs=avc1.42E01E", extension: "mp4" as const },
  { type: "video/webm;codecs=vp9", extension: "webm" as const },
  { type: "video/webm;codecs=vp8", extension: "webm" as const },
  { type: "video/webm", extension: "webm" as const },
];

function getFilename(config: VideoExportConfig, extension: "mp4" | "webm") {
  const stamp = new Date().toISOString().slice(0, 19).replaceAll(":", "-");
  const label = config.mode === "triple" ? "三模式" : "双模式";
  return `监督模型智能建模能力升级-${label}-1920x1080-${stamp}.${extension}`;
}

export function useVideoExporter(onSourceEnded: () => void) {
  const resources = useRef<RecorderResources | null>(null);
  const onSourceEndedRef = useRef(onSourceEnded);
  const [runtime, setRuntime] = useState<VideoExportRuntime | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => { onSourceEndedRef.current = onSourceEnded; }, [onSourceEnded]);

  const releaseResources = useCallback((current: RecorderResources) => {
    cancelAnimationFrame(current.animationFrame);
    current.sourceStream.getTracks().forEach((track) => track.stop());
    current.canvasStream.getTracks().forEach((track) => track.stop());
    current.video.pause();
    current.video.srcObject = null;
  }, []);

  const downloadRecording = useCallback((current: RecorderResources) => {
    if (current.chunks.length === 0) return;
    const blob = new Blob(current.chunks, { type: current.recorder.mimeType || `video/${current.extension}` });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = getFilename(current.config, current.extension);
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
  }, []);

  const stop = useCallback(() => {
    const current = resources.current;
    if (!current) return;
    if (current.recorder.state !== "inactive") {
      current.recorder.stop();
      return;
    }
    window.clearTimeout(current.startTimer);
    releaseResources(current);
    resources.current = null;
    setRuntime(null);
    setElapsedSeconds(0);
  }, [releaseResources]);

  const start = useCallback(async (config: VideoExportConfig) => {
    if (!navigator.mediaDevices?.getDisplayMedia || typeof MediaRecorder === "undefined") {
      throw new Error("当前浏览器不支持页面视频导出，请使用最新版 Chrome 或 Edge。 ");
    }
    if (resources.current) throw new Error("已有视频正在导出，请先结束当前录制。");

    const displayOptions: DisplayMediaOptions = {
      video: {
        displaySurface: "browser",
        // Chromium 会据此在标签页共享流中排除鼠标指针。
        cursor: "never",
        width: { ideal: config.width },
        height: { ideal: config.height },
        frameRate: { ideal: 30, max: 30 },
      } as DisplayVideoConstraints,
      audio: false,
      preferCurrentTab: true,
      selfBrowserSurface: "include",
      surfaceSwitching: "exclude",
    };
    const sourceStream = await navigator.mediaDevices.getDisplayMedia(displayOptions);
    const sourceTrack = sourceStream.getVideoTracks()[0];
    if (!sourceTrack) {
      sourceStream.getTracks().forEach((track) => track.stop());
      throw new Error("未获取到可录制的画面，请重新选择当前标签页。");
    }

    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.srcObject = sourceStream;
    await new Promise<void>((resolve, reject) => {
      video.onloadedmetadata = () => resolve();
      video.onerror = () => reject(new Error("无法读取共享画面，请重新尝试。"));
    });
    await video.play();

    const canvas = document.createElement("canvas");
    canvas.width = config.width;
    canvas.height = config.height;
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) {
      sourceStream.getTracks().forEach((track) => track.stop());
      throw new Error("浏览器无法创建视频画布。 ");
    }

    let animationFrame = 0;
    const drawFrame = () => {
      context.fillStyle = "#030a13";
      context.fillRect(0, 0, config.width, config.height);
      const sourceWidth = video.videoWidth || config.width;
      const sourceHeight = video.videoHeight || config.height;
      const scale = Math.min(config.width / sourceWidth, config.height / sourceHeight);
      const drawWidth = sourceWidth * scale;
      const drawHeight = sourceHeight * scale;
      const x = (config.width - drawWidth) / 2;
      const y = (config.height - drawHeight) / 2;
      context.drawImage(video, x, y, drawWidth, drawHeight);
      animationFrame = requestAnimationFrame(drawFrame);
      if (resources.current) resources.current.animationFrame = animationFrame;
    };
    drawFrame();

    const canvasStream = canvas.captureStream(30);
    const selectedMime = MIME_CANDIDATES.find((candidate) => MediaRecorder.isTypeSupported(candidate.type));
    const recorder = new MediaRecorder(canvasStream, {
      ...(selectedMime ? { mimeType: selectedMime.type } : {}),
      videoBitsPerSecond: 8_000_000,
    });
    const current: RecorderResources = {
      recorder,
      sourceStream,
      canvasStream,
      video,
      animationFrame,
      startTimer: 0,
      chunks: [],
      extension: selectedMime?.extension ?? "webm",
      config,
    };
    resources.current = current;

    recorder.ondataavailable = (event) => { if (event.data.size > 0) current.chunks.push(event.data); };
    recorder.onstop = () => {
      window.clearTimeout(current.startTimer);
      downloadRecording(current);
      releaseResources(current);
      if (resources.current === current) resources.current = null;
      setRuntime(null);
      setElapsedSeconds(0);
      onSourceEndedRef.current();
    };
    sourceTrack.addEventListener("ended", () => {
      if (recorder.state !== "inactive") recorder.stop();
      else {
        window.clearTimeout(current.startTimer);
        releaseResources(current);
        if (resources.current === current) resources.current = null;
        setRuntime(null);
        setElapsedSeconds(0);
        onSourceEndedRef.current();
      }
    }, { once: true });

    current.startTimer = window.setTimeout(() => {
      if (resources.current === current && recorder.state === "inactive") recorder.start(1000);
    }, 250);
    setRuntime({ mode: config.mode, intervalSeconds: config.intervalSeconds, startedAt: Date.now() });
  }, [downloadRecording, releaseResources]);

  useEffect(() => {
    if (!runtime) return;
    const update = () => setElapsedSeconds(Math.floor((Date.now() - runtime.startedAt) / 1000));
    const timer = window.setInterval(update, 1000);
    update();
    return () => window.clearInterval(timer);
  }, [runtime]);

  useEffect(() => () => {
    const current = resources.current;
    if (!current) return;
    window.clearTimeout(current.startTimer);
    cancelAnimationFrame(current.animationFrame);
    current.sourceStream.getTracks().forEach((track) => track.stop());
    current.canvasStream.getTracks().forEach((track) => track.stop());
  }, []);

  return { runtime, elapsedSeconds, start, stop };
}
