import React, { useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  CheckCircle2,
  Maximize2,
  Minimize2,
  Palette,
  Clock,
  Target,
  Check,
  Plus,
  Minus,
} from 'lucide-react';
import {
  PomodoroBackdropPattern,
  PomodoroMode,
  PomodoroSettings,
  Task,
  ThemeMode,
} from '../types';
import { getContrastColor, hexToRgba } from '../services/colorUtils';

export interface PomodoroThemePreset {
  id: string;
  name: string;
  description: string;
  isLight: boolean;
  backgroundStyle: string;
  previewBg: string;
  accentColor: string;
  surfaceTint: string;
  borderColor: string;
  textPrimary: string;
  textSecondary: string;
  trackColor: string;
}

export const POMODORO_THEME_PRESETS: PomodoroThemePreset[] = [
  {
    id: 'workspace',
    name: 'Workspace Native',
    description: 'Matches your active TaskOwl palette',
    isLight: false, // Resolved dynamically from appTheme
    backgroundStyle: '',
    previewBg: '#0f172a',
    accentColor: 'var(--accent-primary)',
    surfaceTint: 'var(--bg-surface-high)',
    borderColor: 'var(--border-subtle)',
    textPrimary: 'var(--text-primary)',
    textSecondary: 'var(--text-secondary)',
    trackColor: 'var(--border-strong)',
  },
  {
    id: 'obsidian',
    name: 'Midnight Obsidian',
    description: 'True jet black with cool sky ring',
    isLight: false,
    backgroundStyle:
      'radial-gradient(circle at 50% 0%, rgba(56, 189, 248, 0.14) 0%, rgba(3, 5, 9, 0) 62%), linear-gradient(165deg, #04060a 0%, #090d14 100%)',
    previewBg: '#060a10',
    accentColor: '#38bdf8',
    surfaceTint: 'rgba(255, 255, 255, 0.06)',
    borderColor: 'rgba(255, 255, 255, 0.12)',
    textPrimary: '#f8fafc',
    textSecondary: '#94a3b8',
    trackColor: 'rgba(255, 255, 255, 0.12)',
  },
  {
    id: 'nordic',
    name: 'Nordic Slate',
    description: 'Deep twilight blue study calm',
    isLight: false,
    backgroundStyle:
      'radial-gradient(circle at 80% 18%, rgba(125, 211, 252, 0.16) 0%, transparent 55%), linear-gradient(155deg, #0b1627 0%, #12253f 55%, #091220 100%)',
    previewBg: '#12253f',
    accentColor: '#7dd3fc',
    surfaceTint: 'rgba(255, 255, 255, 0.08)',
    borderColor: 'rgba(186, 230, 253, 0.16)',
    textPrimary: '#f0f9ff',
    textSecondary: '#bae6fd',
    trackColor: 'rgba(186, 230, 253, 0.16)',
  },
  {
    id: 'forest',
    name: 'Evergreen Canopy',
    description: 'Quiet moss and emerald tones',
    isLight: false,
    backgroundStyle:
      'radial-gradient(circle at 20% 15%, rgba(52, 211, 153, 0.16) 0%, transparent 56%), linear-gradient(155deg, #061812 0%, #0d2b20 55%, #05110c 100%)',
    previewBg: '#0d2b20',
    accentColor: '#34d399',
    surfaceTint: 'rgba(255, 255, 255, 0.07)',
    borderColor: 'rgba(167, 243, 208, 0.15)',
    textPrimary: '#ecfdf5',
    textSecondary: '#a7f3d0',
    trackColor: 'rgba(167, 243, 208, 0.16)',
  },
  {
    id: 'espresso',
    name: 'Warm Espresso',
    description: 'Roasted umber with warm amber dial',
    isLight: false,
    backgroundStyle:
      'radial-gradient(circle at 50% 12%, rgba(251, 191, 36, 0.15) 0%, transparent 58%), linear-gradient(155deg, #17110d 0%, #261b14 55%, #110c09 100%)',
    previewBg: '#261b14',
    accentColor: '#fbbf24',
    surfaceTint: 'rgba(255, 248, 235, 0.07)',
    borderColor: 'rgba(253, 230, 138, 0.16)',
    textPrimary: '#fffbeb',
    textSecondary: '#e7d2b5',
    trackColor: 'rgba(253, 230, 138, 0.16)',
  },
  {
    id: 'twilight',
    name: 'Twilight Plum',
    description: 'Evening plum with soft rose focus arc',
    isLight: false,
    backgroundStyle:
      'radial-gradient(circle at 75% 15%, rgba(251, 113, 133, 0.16) 0%, transparent 55%), linear-gradient(155deg, #160f1b 0%, #24162c 56%, #110b15 100%)',
    previewBg: '#24162c',
    accentColor: '#fb7185',
    surfaceTint: 'rgba(255, 255, 255, 0.07)',
    borderColor: 'rgba(254, 205, 211, 0.16)',
    textPrimary: '#fff1f2',
    textSecondary: '#fecdd3',
    trackColor: 'rgba(254, 205, 211, 0.16)',
  },
  {
    id: 'paper',
    name: 'Daylight Studio',
    description: 'Crisp alabaster editorial canvas',
    isLight: true,
    backgroundStyle:
      'radial-gradient(circle at 50% 0%, rgba(2, 132, 199, 0.08) 0%, transparent 60%), linear-gradient(165deg, #ffffff 0%, #f1f5f9 100%)',
    previewBg: '#f1f5f9',
    accentColor: '#0284c7',
    surfaceTint: 'rgba(15, 23, 42, 0.05)',
    borderColor: 'rgba(15, 23, 42, 0.11)',
    textPrimary: '#0f172a',
    textSecondary: '#475569',
    trackColor: 'rgba(15, 23, 42, 0.12)',
  },
  {
    id: 'custom',
    name: 'Custom Color',
    description: 'Pick your own backdrop & dial tint',
    isLight: false,
    backgroundStyle: '',
    previewBg: '#1e293b',
    accentColor: '#38bdf8',
    surfaceTint: 'rgba(255, 255, 255, 0.08)',
    borderColor: 'rgba(255, 255, 255, 0.15)',
    textPrimary: '#ffffff',
    textSecondary: '#cbd5e1',
    trackColor: 'rgba(255, 255, 255, 0.15)',
  },
];

const CUSTOM_BG_SWATCHES = [
  '#0b1120',
  '#111827',
  '#172554',
  '#064e3b',
  '#3b0764',
  '#451a03',
  '#f8fafc',
  '#fefce8',
];

const MODE_LABELS: Record<PomodoroMode, string> = {
  focus: 'Focus',
  shortBreak: 'Short Break',
  longBreak: 'Long Break',
};

const QUICK_PRESETS = [
  { label: 'Classic 25 / 5', focus: 25, shortBreak: 5, longBreak: 15 },
  { label: 'Deep Work 50 / 10', focus: 50, shortBreak: 10, longBreak: 25 },
  { label: 'Sprint 90 / 20', focus: 90, shortBreak: 20, longBreak: 30 },
];

interface PomodoroViewProps {
  mode: PomodoroMode;
  isRunning: boolean;
  secondsLeft: number;
  totalPhaseSeconds: number;
  completedSessions: number;
  focusMinutesToday: number;
  settings: PomodoroSettings;
  appTheme: ThemeMode;
  appAccentColor: string;
  tasks: Task[];
  selectedTaskId: string | null;
  onSelectMode: (mode: PomodoroMode) => void;
  onToggleRun: () => void;
  onReset: () => void;
  onPreviousPhase: () => void;
  onSkipPhase: () => void;
  onAdjustMinutes: (deltaMinutes: number) => void;
  onUpdateSettings: (updates: Partial<PomodoroSettings>) => void;
  onSelectTask: (taskId: string | null) => void;
  onCompleteLinkedTask?: (taskId: string) => void;
}

export const PomodoroView: React.FC<PomodoroViewProps> = ({
  mode,
  isRunning,
  secondsLeft,
  totalPhaseSeconds,
  completedSessions,
  focusMinutesToday,
  settings,
  appTheme,
  appAccentColor,
  tasks,
  selectedTaskId,
  onSelectMode,
  onToggleRun,
  onReset,
  onPreviousPhase,
  onSkipPhase,
  onAdjustMinutes,
  onUpdateSettings,
  onSelectTask,
  onCompleteLinkedTask,
}) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const openTasks = useMemo(
    () => tasks.filter((t) => t.lane !== 'done'),
    [tasks]
  );

  const linkedTask = useMemo(
    () => openTasks.find((t) => t.id === selectedTaskId) || null,
    [openTasks, selectedTaskId]
  );

  // Resolve active background theme tokens cleanly with guaranteed contrast
  const activeTheme = useMemo(() => {
    if (settings.themeId === 'workspace') {
      const isLight = appTheme === 'light';
      return {
        id: 'workspace',
        name: 'Workspace Native',
        isLight,
        backgroundStyle: isLight
          ? `radial-gradient(circle at 50% 0%, ${hexToRgba(appAccentColor || '#0284c7', 0.1)} 0%, transparent 62%), var(--bg-surface)`
          : `radial-gradient(circle at 50% 0%, ${hexToRgba(appAccentColor || '#38bdf8', 0.14)} 0%, transparent 62%), linear-gradient(180deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0) 100%), var(--bg-surface)`,
        accentColor: appAccentColor || 'var(--accent-primary)',
        accentTextColor: getContrastColor(appAccentColor || (isLight ? '#0284c7' : '#38bdf8')),
        surfaceTint: isLight ? 'rgba(15, 23, 42, 0.05)' : 'rgba(255, 255, 255, 0.06)',
        borderColor: 'var(--border-subtle)',
        textPrimary: 'var(--text-primary)',
        textSecondary: 'var(--text-secondary)',
        trackColor: isLight ? 'rgba(15, 23, 42, 0.12)' : 'rgba(255, 255, 255, 0.12)',
      };
    }

    if (settings.themeId === 'custom') {
      const bgHex = settings.customBgColor || '#0b1120';
      const accentHex = settings.customAccentColor || appAccentColor || '#38bdf8';
      const contrastInk = getContrastColor(bgHex);
      const isLight = contrastInk === '#000000';
      return {
        id: 'custom',
        name: 'Custom Color',
        isLight,
        backgroundStyle: `radial-gradient(circle at 50% 0%, ${hexToRgba(accentHex, isLight ? 0.12 : 0.18)} 0%, transparent 60%), ${bgHex}`,
        accentColor: accentHex,
        accentTextColor: getContrastColor(accentHex),
        surfaceTint: isLight ? 'rgba(15, 23, 42, 0.06)' : 'rgba(255, 255, 255, 0.08)',
        borderColor: isLight ? 'rgba(15, 23, 42, 0.12)' : 'rgba(255, 255, 255, 0.14)',
        textPrimary: isLight ? '#0f172a' : '#f8fafc',
        textSecondary: isLight ? '#475569' : 'rgba(248, 250, 252, 0.72)',
        trackColor: isLight ? 'rgba(15, 23, 42, 0.12)' : 'rgba(255, 255, 255, 0.14)',
      };
    }

    const found =
      POMODORO_THEME_PRESETS.find((t) => t.id === settings.themeId) ||
      POMODORO_THEME_PRESETS[1];
    return {
      ...found,
      accentTextColor: getContrastColor(found.accentColor),
    };
  }, [settings.themeId, settings.customBgColor, settings.customAccentColor, appTheme, appAccentColor]);

  // Format MM:SS
  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formattedTime = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  // Estimated finish wall clock time
  const finishesAtLabel = useMemo(() => {
    if (!isRunning || secondsLeft <= 0) return null;
    const end = new Date(Date.now() + secondsLeft * 1000);
    return end.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }, [isRunning, secondsLeft]);

  // Progress ring geometry
  const ringRadius = 114;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const progressRatio =
    totalPhaseSeconds > 0
      ? Math.max(0, Math.min(1, secondsLeft / totalPhaseSeconds))
      : 0;
  const strokeDashoffset = ringCircumference * (1 - progressRatio);

  const cycleInterval = Math.max(2, settings.longBreakInterval || 4);
  const cyclePosition = completedSessions % cycleInterval;

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && stageRef.current) {
        await stageRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  };

  const clampMinutes = (val: number, min: number, max: number) =>
    Math.max(min, Math.min(max, Math.round(val || min)));

  const patternOverlayStyle = useMemo<React.CSSProperties>(() => {
    if (settings.backdropPattern === 'grid') {
      const lineColor = activeTheme.isLight
        ? 'rgba(15, 23, 42, 0.045)'
        : 'rgba(255, 255, 255, 0.045)';
      return {
        backgroundImage: `linear-gradient(${lineColor} 1px, transparent 1px), linear-gradient(90deg, ${lineColor} 1px, transparent 1px)`,
        backgroundSize: '32px 32px',
      };
    }
    if (settings.backdropPattern === 'horizon') {
      const glow = activeTheme.accentColor.startsWith('var(')
        ? appAccentColor || '#38bdf8'
        : activeTheme.accentColor;
      return {
        backgroundImage: `radial-gradient(ellipse 75% 45% at 50% 100%, ${hexToRgba(glow, activeTheme.isLight ? 0.14 : 0.2)} 0%, transparent 72%)`,
      };
    }
    return {};
  }, [settings.backdropPattern, activeTheme, appAccentColor]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6 rounded-xl card-sheen border border-[var(--border-subtle)]">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] font-heading">
            Pomodoro Focus Studio
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Stay locked into deep work intervals with live countdown sync across tabs and custom ambient themes.
          </p>
        </div>

        <div className="flex items-center gap-5 text-xs text-[var(--text-secondary)] shrink-0">
          <div>
            <span className="block text-[11px] text-[var(--text-muted)]">Today's Sessions</span>
            <span className="text-base font-bold text-[var(--text-primary)] font-mono-num">
              {completedSessions}
            </span>
          </div>
          <div className="h-7 w-px bg-[var(--border-subtle)]" aria-hidden="true" />
          <div>
            <span className="block text-[11px] text-[var(--text-muted)]">Focused Time</span>
            <span className="text-base font-bold text-[var(--text-primary)] font-mono-num">
              {focusMinutesToday} min
            </span>
          </div>
        </div>
      </div>

      {/* Main Split Stage + Theme & Timing Studio */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Focus Timer Stage (8 cols) */}
        <div
          ref={stageRef}
          style={{
            background: activeTheme.backgroundStyle,
            borderColor: activeTheme.borderColor,
            color: activeTheme.textPrimary,
          }}
          className={`xl:col-span-8 relative overflow-hidden rounded-2xl border transition-all duration-300 shadow-sm ${
            isFullscreen
              ? 'min-h-screen flex flex-col justify-between p-6 sm:p-12'
              : 'p-5 sm:p-8 lg:p-10'
          }`}
        >
          {/* Optional Backdrop Pattern Layer */}
          {settings.backdropPattern !== 'clean' && (
            <div
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={patternOverlayStyle}
              aria-hidden="true"
            />
          )}

          {/* Top Stage Bar: Mode Selector & Utility Actions */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Timer phase"
              style={{
                backgroundColor: activeTheme.surfaceTint,
                borderColor: activeTheme.borderColor,
              }}
              className="inline-flex items-center gap-1 p-1 rounded-xl border max-w-full overflow-x-auto"
            >
              {(['focus', 'shortBreak', 'longBreak'] as PomodoroMode[]).map((item) => {
                const isActive = mode === item;
                return (
                  <button
                    key={item}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onSelectMode(item)}
                    style={
                      isActive
                        ? {
                            backgroundColor: activeTheme.accentColor,
                            color: activeTheme.accentTextColor,
                          }
                        : { color: activeTheme.textSecondary }
                    }
                    className="px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer"
                  >
                    {MODE_LABELS[item]}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
                style={{
                  backgroundColor: activeTheme.surfaceTint,
                  borderColor: activeTheme.borderColor,
                  color: activeTheme.textPrimary,
                }}
                className="h-10 w-10 rounded-xl border flex items-center justify-center hover:opacity-85 transition-opacity cursor-pointer"
                title={settings.soundEnabled ? 'Mute completion chime' : 'Enable completion chime'}
                aria-label={settings.soundEnabled ? 'Mute completion chime' : 'Enable completion chime'}
              >
                {settings.soundEnabled ? (
                  <Volume2 className="w-4 h-4" />
                ) : (
                  <VolumeX className="w-4 h-4 opacity-60" />
                )}
              </button>

              <button
                type="button"
                onClick={handleToggleFullscreen}
                style={{
                  backgroundColor: activeTheme.surfaceTint,
                  borderColor: activeTheme.borderColor,
                  color: activeTheme.textPrimary,
                }}
                className="h-10 w-10 rounded-xl border flex items-center justify-center hover:opacity-85 transition-opacity cursor-pointer"
                title={isFullscreen ? 'Exit focus fullscreen' : 'Enter focus fullscreen'}
                aria-label={isFullscreen ? 'Exit focus fullscreen' : 'Enter focus fullscreen'}
              >
                {isFullscreen ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Center Dial */}
          <div className="relative z-10 flex flex-col items-center justify-center py-8 sm:py-10">
            <div className="relative w-60 h-60 sm:w-72 sm:h-72 flex items-center justify-center">
              <svg
                className="w-full h-full -rotate-90"
                viewBox="0 0 260 260"
                aria-hidden="true"
              >
                <circle
                  cx="130"
                  cy="130"
                  r={ringRadius}
                  fill="none"
                  stroke={activeTheme.trackColor}
                  strokeWidth="8"
                />
                <circle
                  cx="130"
                  cy="130"
                  r={ringRadius}
                  fill="none"
                  stroke={activeTheme.accentColor}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-[stroke-dashoffset] duration-300 ease-linear"
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
                <span
                  style={{ color: activeTheme.textSecondary }}
                  className="text-xs font-medium tracking-wide mb-1.5"
                >
                  {mode === 'focus'
                    ? 'Focus Session'
                    : mode === 'shortBreak'
                    ? 'Short Break'
                    : 'Long Break'}
                </span>

                <div
                  role="timer"
                  aria-live="off"
                  style={{ color: activeTheme.textPrimary }}
                  className="text-5xl sm:text-6xl font-bold tracking-tight font-mono-num leading-none"
                >
                  {formattedTime}
                </div>

                <div
                  style={{ color: activeTheme.textSecondary }}
                  className="mt-3 text-xs flex items-center gap-2 font-mono-num"
                >
                  {finishesAtLabel ? (
                    <span>Ends at {finishesAtLabel}</span>
                  ) : (
                    <span>
                      Cycle {cyclePosition + (mode === 'focus' ? 1 : 0)} of {cycleInterval}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* 4-Step Cycle Progress Indicator */}
            <div className="flex items-center gap-2 mt-2" aria-label={`Completed ${cyclePosition} of ${cycleInterval} focus sessions in current cycle`}>
              {Array.from({ length: cycleInterval }).map((_, idx) => {
                const isDone = idx < cyclePosition;
                const isCurrent = idx === cyclePosition && mode === 'focus';
                return (
                  <span
                    key={idx}
                    style={{
                      backgroundColor: isDone
                        ? activeTheme.accentColor
                        : activeTheme.trackColor,
                      outline: isCurrent ? `2px solid ${activeTheme.accentColor}` : 'none',
                      outlineOffset: '2px',
                    }}
                    className="w-6 h-1.5 rounded-full transition-colors"
                  />
                );
              })}
            </div>

            {/* Primary Controls */}
            <div className="flex flex-wrap items-center justify-center gap-3 mt-7">
              <button
                type="button"
                onClick={() => onAdjustMinutes(-1)}
                disabled={isRunning || secondsLeft <= 60}
                style={{
                  backgroundColor: activeTheme.surfaceTint,
                  borderColor: activeTheme.borderColor,
                  color: activeTheme.textPrimary,
                }}
                className="h-11 px-3.5 rounded-xl border text-xs font-medium flex items-center gap-1 disabled:opacity-40 hover:opacity-85 transition-opacity cursor-pointer"
                title="Subtract 1 minute"
              >
                <Minus className="w-3.5 h-3.5" />
                <span className="font-mono-num">1m</span>
              </button>

              <button
                type="button"
                onClick={onToggleRun}
                style={{
                  backgroundColor: activeTheme.accentColor,
                  color: activeTheme.accentTextColor,
                }}
                className="h-12 px-8 rounded-xl text-sm font-bold flex items-center gap-2.5 shadow-lg hover:brightness-105 active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer"
              >
                {isRunning ? (
                  <>
                    <Pause className="w-4 h-4 fill-current" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    <span>{secondsLeft < totalPhaseSeconds ? 'Resume' : 'Start'}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onAdjustMinutes(5)}
                disabled={isRunning}
                style={{
                  backgroundColor: activeTheme.surfaceTint,
                  borderColor: activeTheme.borderColor,
                  color: activeTheme.textPrimary,
                }}
                className="h-11 px-3.5 rounded-xl border text-xs font-medium flex items-center gap-1 disabled:opacity-40 hover:opacity-85 transition-opacity cursor-pointer"
                title="Add 5 minutes"
              >
                <Plus className="w-3.5 h-3.5" />
                <span className="font-mono-num">5m</span>
              </button>

              <button
                type="button"
                onClick={onReset}
                style={{
                  backgroundColor: activeTheme.surfaceTint,
                  borderColor: activeTheme.borderColor,
                  color: activeTheme.textPrimary,
                }}
                className="h-11 w-11 rounded-xl border flex items-center justify-center hover:opacity-85 transition-opacity cursor-pointer"
                title="Reset current phase"
                aria-label="Reset timer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onPreviousPhase}
                style={{
                  backgroundColor: activeTheme.surfaceTint,
                  borderColor: activeTheme.borderColor,
                  color: activeTheme.textPrimary,
                }}
                className="h-11 w-11 rounded-xl border flex items-center justify-center hover:opacity-85 transition-opacity cursor-pointer"
                title="Go back to previous phase"
                aria-label="Go back to previous phase"
              >
                <SkipBack className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onSkipPhase}
                style={{
                  backgroundColor: activeTheme.surfaceTint,
                  borderColor: activeTheme.borderColor,
                  color: activeTheme.textPrimary,
                }}
                className="h-11 w-11 rounded-xl border flex items-center justify-center hover:opacity-85 transition-opacity cursor-pointer"
                title="Skip to next phase"
                aria-label="Skip to next phase"
              >
                <SkipForward className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Bottom Bar: Active Workspace Task Link */}
          <div
            style={{
              backgroundColor: activeTheme.surfaceTint,
              borderColor: activeTheme.borderColor,
            }}
            className="relative z-10 rounded-xl border p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <Target
                className="w-4 h-4 shrink-0"
                style={{ color: activeTheme.accentColor }}
              />
              <div className="min-w-0 flex-1">
                <label
                  htmlFor="pomodoro-task-select"
                  style={{ color: activeTheme.textSecondary }}
                  className="block text-[11px] font-medium mb-1"
                >
                  Active Deliverable Focus
                </label>
                <select
                  id="pomodoro-task-select"
                  value={selectedTaskId || ''}
                  onChange={(e) => onSelectTask(e.target.value || null)}
                  style={{
                    color: activeTheme.textPrimary,
                    backgroundColor: activeTheme.isLight
                      ? 'rgba(255,255,255,0.85)'
                      : 'rgba(0,0,0,0.28)',
                    borderColor: activeTheme.borderColor,
                  }}
                  className="w-full h-9 px-2.5 rounded-lg border text-xs font-medium outline-none"
                >
                  <option value="">General deep focus (no linked task)</option>
                  {openTasks.map((t) => (
                    <option
                      key={t.id}
                      value={t.id}
                      style={{
                        backgroundColor: activeTheme.isLight ? '#ffffff' : '#0f172a',
                        color: activeTheme.isLight ? '#0f172a' : '#f8fafc',
                      }}
                    >
                      {t.title} ({t.priority})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {linkedTask && onCompleteLinkedTask && (
              <button
                type="button"
                onClick={() => onCompleteLinkedTask(linkedTask.id)}
                style={{
                  borderColor: activeTheme.borderColor,
                  color: activeTheme.textPrimary,
                }}
                className="h-9 px-3.5 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 hover:opacity-85 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" style={{ color: activeTheme.accentColor }} />
                <span>Mark Done</span>
              </button>
            )}
          </div>
        </div>

        {/* Right Column: Theme Customizer & Interval Settings (4 cols) */}
        <div className="xl:col-span-4 rounded-xl card-sheen border border-[var(--border-subtle)] p-5 sm:p-6 space-y-6">
          {/* Background Themes */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                <Palette className="w-4 h-4 text-[var(--accent-primary)]" />
                <span>Background Theme</span>
              </h2>
              <span className="text-xs text-[var(--text-muted)]">
                {activeTheme.name}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {POMODORO_THEME_PRESETS.map((preset) => {
                const isSelected = settings.themeId === preset.id;
                const swatchBg =
                  preset.id === 'workspace'
                    ? appTheme === 'light'
                      ? '#f8fafc'
                      : '#0a0a0a'
                    : preset.id === 'custom'
                    ? settings.customBgColor
                    : preset.previewBg;
                const swatchAccent =
                  preset.id === 'workspace'
                    ? appAccentColor || '#38bdf8'
                    : preset.id === 'custom'
                    ? settings.customAccentColor
                    : preset.accentColor;

                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onUpdateSettings({ themeId: preset.id })}
                    className={`group flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/10'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface-low)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <span
                      style={{ backgroundColor: swatchBg }}
                      className="w-8 h-8 rounded-lg border border-white/15 shrink-0 flex items-center justify-center relative overflow-hidden shadow-inner"
                    >
                      <span
                        style={{ backgroundColor: swatchAccent }}
                        className="w-3 h-3 rounded-full"
                      />
                    </span>

                    <div className="min-w-0 flex-1">
                      <span className="text-xs font-semibold text-[var(--text-primary)] block truncate">
                        {preset.name}
                      </span>
                      <span className="text-[11px] text-[var(--text-muted)] block truncate">
                        {preset.id === 'custom' ? settings.customBgColor : preset.description}
                      </span>
                    </div>

                    {isSelected && (
                      <Check className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Custom Color Pickers when Custom Color theme is active */}
            {settings.themeId === 'custom' && (
              <div className="pt-2 space-y-3 border-t border-[var(--border-subtle)]">
                <div className="grid grid-cols-2 gap-3">
                  <label className="block space-y-1">
                    <span className="text-[11px] font-medium text-[var(--text-secondary)] block">
                      Background Color
                    </span>
                    <div className="flex items-center gap-2 p-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-low)]">
                      <input
                        type="color"
                        value={settings.customBgColor}
                        onChange={(e) =>
                          onUpdateSettings({ customBgColor: e.target.value })
                        }
                        className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent p-0"
                        aria-label="Custom background color"
                      />
                      <span className="text-xs font-mono-num text-[var(--text-primary)] uppercase">
                        {settings.customBgColor}
                      </span>
                    </div>
                  </label>

                  <label className="block space-y-1">
                    <span className="text-[11px] font-medium text-[var(--text-secondary)] block">
                      Dial Accent
                    </span>
                    <div className="flex items-center gap-2 p-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-low)]">
                      <input
                        type="color"
                        value={settings.customAccentColor}
                        onChange={(e) =>
                          onUpdateSettings({ customAccentColor: e.target.value })
                        }
                        className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent p-0"
                        aria-label="Custom dial accent color"
                      />
                      <span className="text-xs font-mono-num text-[var(--text-primary)] uppercase">
                        {settings.customAccentColor}
                      </span>
                    </div>
                  </label>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {CUSTOM_BG_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => onUpdateSettings({ customBgColor: hex })}
                      style={{ backgroundColor: hex }}
                      className={`w-6 h-6 rounded-md border transition-transform hover:scale-110 cursor-pointer ${
                        settings.customBgColor.toLowerCase() === hex.toLowerCase()
                          ? 'border-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)]/40'
                          : 'border-[var(--border-strong)]'
                      }`}
                      title={`Use ${hex}`}
                      aria-label={`Select backdrop color ${hex}`}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Backdrop Pattern */}
            <div className="pt-1">
              <span className="text-[11px] font-medium text-[var(--text-secondary)] block mb-1.5">
                Backdrop Texture
              </span>
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-lg bg-[var(--bg-surface-low)] border border-[var(--border-subtle)]">
                {(
                  [
                    { id: 'clean', label: 'Clean' },
                    { id: 'horizon', label: 'Horizon Glow' },
                    { id: 'grid', label: 'Focus Grid' },
                  ] as Array<{ id: PomodoroBackdropPattern; label: string }>
                ).map((pattern) => {
                  const active = settings.backdropPattern === pattern.id;
                  return (
                    <button
                      key={pattern.id}
                      type="button"
                      onClick={() => onUpdateSettings({ backdropPattern: pattern.id })}
                      className={`py-1.5 px-2 rounded-md text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm border border-[var(--border-subtle)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {pattern.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="h-px bg-[var(--border-subtle)]" />

          {/* Interval Lengths & Presets */}
          <div className="space-y-3.5">
            <h2 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[var(--accent-primary)]" />
              <span>Timer Intervals</span>
            </h2>

            {/* Quick Presets */}
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PRESETS.map((preset) => {
                const active =
                  settings.focusMinutes === preset.focus &&
                  settings.shortBreakMinutes === preset.shortBreak;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() =>
                      onUpdateSettings({
                        focusMinutes: preset.focus,
                        shortBreakMinutes: preset.shortBreak,
                        longBreakMinutes: preset.longBreak,
                      })
                    }
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface-low)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <label className="block space-y-1">
                <span className="text-[11px] font-medium text-[var(--text-secondary)] block">
                  Focus (m)
                </span>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={settings.focusMinutes}
                  onChange={(e) =>
                    onUpdateSettings({
                      focusMinutes: clampMinutes(Number(e.target.value), 1, 120),
                    })
                  }
                  className="w-full h-9 px-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-low)] text-sm font-semibold font-mono-num text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] font-medium text-[var(--text-secondary)] block">
                  Short (m)
                </span>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={settings.shortBreakMinutes}
                  onChange={(e) =>
                    onUpdateSettings({
                      shortBreakMinutes: clampMinutes(Number(e.target.value), 1, 60),
                    })
                  }
                  className="w-full h-9 px-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-low)] text-sm font-semibold font-mono-num text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] font-medium text-[var(--text-secondary)] block">
                  Long (m)
                </span>
                <input
                  type="number"
                  min={1}
                  max={90}
                  value={settings.longBreakMinutes}
                  onChange={(e) =>
                    onUpdateSettings({
                      longBreakMinutes: clampMinutes(Number(e.target.value), 1, 90),
                    })
                  }
                  className="w-full h-9 px-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-low)] text-sm font-semibold font-mono-num text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
                />
              </label>
            </div>

            <div className="space-y-2 pt-1">
              <label className="flex items-center justify-between gap-3 py-1 cursor-pointer">
                <span className="text-xs text-[var(--text-secondary)]">
                  Auto-start breaks when focus ends
                </span>
                <input
                  type="checkbox"
                  checked={settings.autoStartBreaks}
                  onChange={(e) =>
                    onUpdateSettings({ autoStartBreaks: e.target.checked })
                  }
                  className="w-4 h-4 accent-[var(--accent-primary)] rounded cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-3 py-1 cursor-pointer">
                <span className="text-xs text-[var(--text-secondary)]">
                  Auto-start next focus after break
                </span>
                <input
                  type="checkbox"
                  checked={settings.autoStartFocus}
                  onChange={(e) =>
                    onUpdateSettings({ autoStartFocus: e.target.checked })
                  }
                  className="w-4 h-4 accent-[var(--accent-primary)] rounded cursor-pointer"
                />
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
