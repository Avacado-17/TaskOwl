import { useState, useEffect, useCallback, useRef } from 'react';
import { PomodoroMode, PomodoroSettings } from '../types';
import { sounds } from '../services/soundEffects';

const STORAGE_KEY = 'taskowl_pomodoro_state_v1';
const BASE_DOCUMENT_TITLE = 'TaskOwl — Real-Time Workspace Automation & Delivery Hub';

export const DEFAULT_POMODORO_SETTINGS: PomodoroSettings = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  longBreakInterval: 4,
  autoStartBreaks: false,
  autoStartFocus: false,
  soundEnabled: true,
  themeId: 'workspace',
  customBgColor: '#0b1120',
  customAccentColor: '#38bdf8',
  backdropPattern: 'horizon',
};

interface PersistedPomodoroState {
  mode: PomodoroMode;
  isRunning: boolean;
  secondsLeft: number;
  targetEndAtMs: number | null;
  completedSessions: number;
  focusMinutesToday: number;
  statsDate: string;
  selectedTaskId: string | null;
  settings: PomodoroSettings;
}

function getTodayDateKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getPhaseDurationSeconds(mode: PomodoroMode, settings: PomodoroSettings): number {
  if (mode === 'focus') return Math.max(1, settings.focusMinutes) * 60;
  if (mode === 'shortBreak') return Math.max(1, settings.shortBreakMinutes) * 60;
  return Math.max(1, settings.longBreakMinutes) * 60;
}

function loadInitialState(): PersistedPomodoroState {
  const todayKey = getTodayDateKey();
  const fallback: PersistedPomodoroState = {
    mode: 'focus',
    isRunning: false,
    secondsLeft: DEFAULT_POMODORO_SETTINGS.focusMinutes * 60,
    targetEndAtMs: null,
    completedSessions: 0,
    focusMinutesToday: 0,
    statsDate: todayKey,
    selectedTaskId: null,
    settings: DEFAULT_POMODORO_SETTINGS,
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedPomodoroState>;
    const settings: PomodoroSettings = {
      ...DEFAULT_POMODORO_SETTINGS,
      ...(parsed.settings || {}),
    };
    const mode: PomodoroMode =
      parsed.mode === 'shortBreak' || parsed.mode === 'longBreak' ? parsed.mode : 'focus';
    const isSameDay = parsed.statsDate === todayKey;

    let secondsLeft =
      typeof parsed.secondsLeft === 'number' && parsed.secondsLeft > 0
        ? Math.round(parsed.secondsLeft)
        : getPhaseDurationSeconds(mode, settings);
    let isRunning = Boolean(parsed.isRunning);
    let targetEndAtMs = typeof parsed.targetEndAtMs === 'number' ? parsed.targetEndAtMs : null;

    if (isRunning && targetEndAtMs) {
      const remaining = Math.max(0, Math.ceil((targetEndAtMs - Date.now()) / 1000));
      if (remaining > 0) {
        secondsLeft = remaining;
      } else {
        // Elapsed while closed -> reset cleanly to paused phase duration
        isRunning = false;
        targetEndAtMs = null;
        secondsLeft = getPhaseDurationSeconds(mode, settings);
      }
    } else {
      isRunning = false;
      targetEndAtMs = null;
    }

    return {
      mode,
      isRunning,
      secondsLeft,
      targetEndAtMs,
      completedSessions: isSameDay ? Math.max(0, Number(parsed.completedSessions) || 0) : 0,
      focusMinutesToday: isSameDay ? Math.max(0, Number(parsed.focusMinutesToday) || 0) : 0,
      statsDate: todayKey,
      selectedTaskId: typeof parsed.selectedTaskId === 'string' ? parsed.selectedTaskId : null,
      settings,
    };
  } catch {
    return fallback;
  }
}

export function usePomodoroTimer(
  onPhaseCompleteNotice?: (message: string) => void,
  isPomodoroTabActive?: boolean
) {
  const [state, setState] = useState<PersistedPomodoroState>(loadInitialState);
  const noticeRef = useRef(onPhaseCompleteNotice);
  noticeRef.current = onPhaseCompleteNotice;

  // Persist state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const completeCurrentPhase = useCallback((current: PersistedPomodoroState, completedNaturally: boolean): PersistedPomodoroState => {
    const todayKey = getTodayDateKey();
    const isSameDay = current.statsDate === todayKey;
    const prevCompleted = isSameDay ? current.completedSessions : 0;
    const prevMinutes = isSameDay ? current.focusMinutesToday : 0;

    if (current.settings.soundEnabled && completedNaturally) {
      if (current.mode === 'focus') {
        sounds.playSuccessChime();
      } else {
        sounds.playCalendarSyncChime();
      }
    }

    if (current.mode === 'focus') {
      const nextCompleted = completedNaturally ? prevCompleted + 1 : prevCompleted;
      const addedMinutes = completedNaturally ? current.settings.focusMinutes : 0;
      const interval = Math.max(2, current.settings.longBreakInterval || 4);
      const nextMode: PomodoroMode =
        completedNaturally && nextCompleted > 0 && nextCompleted % interval === 0
          ? 'longBreak'
          : 'shortBreak';
      const nextSeconds = getPhaseDurationSeconds(nextMode, current.settings);
      const autoStart = completedNaturally && current.settings.autoStartBreaks;

      if (completedNaturally && noticeRef.current) {
        noticeRef.current(
          nextMode === 'longBreak'
            ? `Focus sprint complete! Time for a ${current.settings.longBreakMinutes}m long break.`
            : `Focus sprint complete! Take a ${current.settings.shortBreakMinutes}m break.`
        );
      }

      return {
        ...current,
        mode: nextMode,
        isRunning: autoStart,
        secondsLeft: nextSeconds,
        targetEndAtMs: autoStart ? Date.now() + nextSeconds * 1000 : null,
        completedSessions: nextCompleted,
        focusMinutesToday: prevMinutes + addedMinutes,
        statsDate: todayKey,
      };
    }

    // Break -> Focus
    const nextSeconds = getPhaseDurationSeconds('focus', current.settings);
    const autoStart = completedNaturally && current.settings.autoStartFocus;
    if (completedNaturally && noticeRef.current) {
      noticeRef.current('Break finished — ready for your next focus sprint.');
    }

    return {
      ...current,
      mode: 'focus',
      isRunning: autoStart,
      secondsLeft: nextSeconds,
      targetEndAtMs: autoStart ? Date.now() + nextSeconds * 1000 : null,
      completedSessions: prevCompleted,
      focusMinutesToday: prevMinutes,
      statsDate: todayKey,
    };
  }, []);

  // Drift-proof wall-clock ticker when running
  useEffect(() => {
    if (!state.isRunning || !state.targetEndAtMs) return;

    const timer = window.setInterval(() => {
      setState((prev) => {
        if (!prev.isRunning || !prev.targetEndAtMs) return prev;
        const remaining = Math.max(0, Math.ceil((prev.targetEndAtMs - Date.now()) / 1000));
        if (remaining <= 0) {
          return completeCurrentPhase(prev, true);
        }
        if (remaining === prev.secondsLeft) return prev;
        return { ...prev, secondsLeft: remaining };
      });
    }, 250);

    return () => window.clearInterval(timer);
  }, [state.isRunning, state.targetEndAtMs, completeCurrentPhase]);

  // Live countdown in browser tab title while active
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (state.isRunning) {
      const m = String(Math.floor(state.secondsLeft / 60)).padStart(2, '0');
      const s = String(state.secondsLeft % 60).padStart(2, '0');
      const label =
        state.mode === 'focus'
          ? 'Focus'
          : state.mode === 'shortBreak'
          ? 'Short Break'
          : 'Long Break';
      document.title = `${m}:${s} · ${label} — TaskOwl`;
    } else {
      document.title = BASE_DOCUMENT_TITLE;
    }
  }, [state.isRunning, state.secondsLeft, state.mode]);

  const toggleRun = useCallback(() => {
    setState((prev) => {
      if (prev.isRunning) {
        const remaining = prev.targetEndAtMs
          ? Math.max(1, Math.ceil((prev.targetEndAtMs - Date.now()) / 1000))
          : prev.secondsLeft;
        return {
          ...prev,
          isRunning: false,
          secondsLeft: remaining,
          targetEndAtMs: null,
        };
      }
      const secs = prev.secondsLeft > 0 ? prev.secondsLeft : getPhaseDurationSeconds(prev.mode, prev.settings);
      return {
        ...prev,
        isRunning: true,
        secondsLeft: secs,
        targetEndAtMs: Date.now() + secs * 1000,
      };
    });
  }, []);

  // Spacebar play/pause when Pomodoro tab is open
  useEffect(() => {
    if (!isPomodoroTabActive) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space') return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toUpperCase();
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        tag === 'BUTTON' ||
        target?.isContentEditable
      ) {
        return;
      }
      e.preventDefault();
      toggleRun();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPomodoroTabActive, toggleRun]);

  const selectMode = useCallback((nextMode: PomodoroMode) => {
    setState((prev) => ({
      ...prev,
      mode: nextMode,
      isRunning: false,
      targetEndAtMs: null,
      secondsLeft: getPhaseDurationSeconds(nextMode, prev.settings),
    }));
  }, []);

  const reset = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isRunning: false,
      targetEndAtMs: null,
      secondsLeft: getPhaseDurationSeconds(prev.mode, prev.settings),
    }));
  }, []);

  const skipPhase = useCallback(() => {
    setState((prev) => completeCurrentPhase(prev, false));
  }, [completeCurrentPhase]);

  const previousPhase = useCallback(() => {
    setState((prev) => {
      const interval = Math.max(2, prev.settings.longBreakInterval || 4);
      let prevMode: PomodoroMode = 'focus';
      if (prev.mode === 'focus') {
        prevMode =
          prev.completedSessions > 0 && prev.completedSessions % interval === 0
            ? 'longBreak'
            : 'shortBreak';
      } else {
        prevMode = 'focus';
      }
      const nextSeconds = getPhaseDurationSeconds(prevMode, prev.settings);
      return {
        ...prev,
        mode: prevMode,
        isRunning: false,
        targetEndAtMs: null,
        secondsLeft: nextSeconds,
      };
    });
  }, []);

  const adjustMinutes = useCallback((deltaMinutes: number) => {
    setState((prev) => {
      if (prev.isRunning) return prev;
      const nextSeconds = Math.max(60, prev.secondsLeft + deltaMinutes * 60);
      return {
        ...prev,
        secondsLeft: nextSeconds,
      };
    });
  }, []);

  const updateSettings = useCallback((updates: Partial<PomodoroSettings>) => {
    setState((prev) => {
      const nextSettings: PomodoroSettings = { ...prev.settings, ...updates };
      let nextSeconds = prev.secondsLeft;

      // If timer is paused at full duration or corresponding duration changed, sync remaining time cleanly
      if (!prev.isRunning) {
        const oldFull = getPhaseDurationSeconds(prev.mode, prev.settings);
        const newFull = getPhaseDurationSeconds(prev.mode, nextSettings);
        if (oldFull !== newFull && prev.secondsLeft === oldFull) {
          nextSeconds = newFull;
        }
      }

      return {
        ...prev,
        settings: nextSettings,
        secondsLeft: nextSeconds,
      };
    });
  }, []);

  const selectTask = useCallback((taskId: string | null) => {
    setState((prev) => ({ ...prev, selectedTaskId: taskId }));
  }, []);

  const totalPhaseSeconds = getPhaseDurationSeconds(state.mode, state.settings);

  return {
    mode: state.mode,
    isRunning: state.isRunning,
    secondsLeft: state.secondsLeft,
    totalPhaseSeconds,
    completedSessions: state.completedSessions,
    focusMinutesToday: state.focusMinutesToday,
    settings: state.settings,
    selectedTaskId: state.selectedTaskId,
    selectMode,
    toggleRun,
    reset,
    skipPhase,
    previousPhase,
    adjustMinutes,
    updateSettings,
    selectTask,
  };
}
