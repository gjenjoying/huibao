"use client";

import { useMemo, useState } from "react";
import { Check, Clock3, Film, Info, MonitorPlay, X } from "lucide-react";
import type { ComparisonMode } from "@/types/presentation";
import type { VideoExportConfig } from "@/types/videoExport";

type Props = {
  currentMode: ComparisonMode;
  onClose: () => void;
  onStart: (config: VideoExportConfig) => Promise<void>;
};

export function VideoExportDialog({ currentMode, onClose, onStart }: Props) {
  const [mode, setMode] = useState<ComparisonMode>(currentMode);
  const [intervalSeconds, setIntervalSeconds] = useState(8);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const estimatedSeconds = useMemo(() => {
    const common = mode === "triple" ? 8 : 7;
    const base = common * intervalSeconds;
    const animationReserve = Math.max(0, 14 - intervalSeconds) + Math.max(0, 10 - intervalSeconds) + (mode === "triple" ? Math.max(0, 13 - intervalSeconds) : 0);
    return base + animationReserve;
  }, [intervalSeconds, mode]);

  const begin = async () => {
    setBusy(true); setError("");
    try {
      await onStart({ mode, intervalSeconds, width: 1920, height: 1080 });
      onClose();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "视频导出未能启动，请重试。");
      setBusy(false);
    }
  };

  return (
    <div className="export-dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target && !busy) onClose(); }}>
      <section className="export-dialog" role="dialog" aria-modal="true" aria-labelledby="video-export-title">
        <header><div className="export-dialog-icon"><Film /></div><div><span>会议大屏视频</span><h2 id="video-export-title">导出自动演示视频</h2></div><button onClick={onClose} disabled={busy} aria-label="关闭导出设置"><X /></button></header>
        <div className="export-dialog-body">
          <div className="export-format-card"><div className="format-preview"><span>16:9</span><i>1920 × 1080</i></div><div><span><MonitorPlay /> 输出规格</span><strong>全高清横屏视频</strong><p>输出画面固定为 16:9，非同宽高比的共享画面会自动增加深色留边，不会裁掉演示内容。</p></div><Check className="format-check" /></div>

          <fieldset><legend>选择对比范围</legend><div className="export-mode-options"><button className={mode === "dual" ? "active" : ""} onClick={() => setMode("dual")}><span>双模式对比</span><small>手工建模 vs 画布建模</small></button><button className={mode === "triple" ? "active" : ""} onClick={() => setMode("triple")}><span>三模式对比</span><small>手工、画布与 AI 建模</small></button></div></fieldset>

          <fieldset><legend>常规章节停留时间</legend><div className="interval-control"><input type="range" min="4" max="15" step="1" value={intervalSeconds} onChange={(event) => setIntervalSeconds(Number(event.target.value))} aria-label="自动播放时间间隔" /><output><strong>{intervalSeconds}</strong> 秒 / 章节</output></div><div className="interval-presets">{[5, 8, 12].map((value) => <button key={value} className={intervalSeconds === value ? "active" : ""} onClick={() => setIntervalSeconds(value)}>{value === 5 ? "紧凑" : value === 8 ? "标准" : "从容"} · {value}秒</button>)}</div><p className="field-help"><Clock3 /> 竞速和 AI 画布章节会自动保留完整动画时间，不会因间隔较短而被截断。</p></fieldset>

          <div className="export-summary"><span>预计视频时长</span><strong>约 {Math.floor(estimatedSeconds / 60)}分 {estimatedSeconds % 60}秒</strong><i>{mode === "triple" ? "三模式" : "双模式"} · 30 帧/秒 · 本地生成</i></div>
          <div className="capture-guide"><Info /><p><strong>开始后，请在浏览器弹窗中选择“当前标签页”。</strong><span>录制期间请保持此标签页可见且不要手动滚动。播放结束后视频会自动下载；如需提前结束，请使用浏览器的“停止共享”按钮。</span></p></div>
          {error && <div className="export-error">{error}</div>}
        </div>
        <footer><button className="button button-ghost" onClick={onClose} disabled={busy}>取消</button><button className="button button-primary export-start-button" onClick={begin} disabled={busy}>{busy ? "等待选择当前标签页…" : <><Film size={16} />开始录制并导出</>}</button></footer>
      </section>
    </div>
  );
}
