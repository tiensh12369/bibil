import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AIAnalysisReport,
  AppSettings,
  AppState,
  Cycle,
  CyclePhase,
  DEFAULT_QUICK_CHIPS,
  LogType,
  ObservationLog,
  RewardRecord,
  WeeklyPromise,
} from '../types';
import { createDemoState } from '../data/seed';

const STORAGE_KEY = 'bibil_app_state_v1';

function getLocalDateString(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function createInitialCycle(cycleNumber = 1): Cycle {
  return {
    id: `cycle-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    cycleNumber,
    startDate: getLocalDateString(),
    phase: 'observe',
    isHighPerformanceWeek: false,
    trustCount: 0,
  };
}

function createInitialState(): AppState {
  const firstCycle = createInitialCycle(1);
  return {
    hasOnboarded: false,
    cycles: [firstCycle],
    activeCycleId: firstCycle.id,
    logs: [],
    promises: [],
    rewards: [],
    aiReports: [],
    settings: {
      geminiApiKey: '',
      hapticEnabled: true,
      theme: 'light',
      customQuickChips: DEFAULT_QUICK_CHIPS,
    },
  };
}

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed || !Array.isArray(parsed.cycles) || parsed.cycles.length === 0) {
      return createInitialState();
    }
    return {
      ...createInitialState(),
      ...parsed,
      settings: {
        ...createInitialState().settings,
        ...(parsed.settings ?? {}),
      },
    };
  } catch {
    return createInitialState();
  }
}

export function getCycleCurrentDay(cycle: Cycle): number {
  if (typeof cycle.simulatedDay === 'number') {
    return Math.min(14, Math.max(1, cycle.simulatedDay));
  }
  const [sy, sm, sd] = cycle.startDate.split('-').map(Number);
  const startMidnight = new Date(sy, (sm || 1) - 1, sd || 1);
  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round((todayMidnight.getTime() - startMidnight.getTime()) / (24 * 3600 * 1000)) + 1;
  return Math.min(14, Math.max(1, diffDays));
}

export function useBibilStore() {
  const [state, setState] = useState<AppState>(() => loadState());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const activeCycle = useMemo(() => {
    return state.cycles.find((c) => c.id === state.activeCycleId) ?? state.cycles[0];
  }, [state.cycles, state.activeCycleId]);

  const currentDay = useMemo(() => getCycleCurrentDay(activeCycle), [activeCycle]);

  const activeLogs = useMemo(
    () => state.logs.filter((l) => l.cycleId === activeCycle.id),
    [state.logs, activeCycle.id]
  );

  const activePromises = useMemo(
    () => state.promises.filter((p) => p.cycleId === activeCycle.id),
    [state.promises, activeCycle.id]
  );

  const completeOnboarding = useCallback(() => {
    const today = getLocalDateString();
    setState((prev) => ({
      ...prev,
      hasOnboarded: true,
      cycles: prev.cycles.map((c) =>
        c.id === prev.activeCycleId ? { ...c, startDate: today, simulatedDay: undefined } : c
      ),
    }));
  }, []);

  const restartObserveFromToday = useCallback(() => {
    const today = getLocalDateString();
    setState((prev) => ({
      ...prev,
      cycles: prev.cycles.map((c) =>
        c.id === activeCycle.id
          ? { ...c, startDate: today, phase: 'observe', simulatedDay: undefined }
          : c
      ),
    }));
  }, [activeCycle.id]);

  const addLog = useCallback(
    (input: {
      rawText: string;
      reframedText?: string;
      emotions: string[];
      logType?: LogType;
      relatedPromiseId?: string;
      durationSec?: number;
    }) => {
      const newLog: ObservationLog = {
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        cycleId: activeCycle.id,
        dayNumber: currentDay,
        createdAt: new Date().toISOString(),
        logType: input.logType ?? 'observation',
        rawText: input.rawText.trim(),
        reframedText: input.reframedText?.trim() || undefined,
        emotions: input.emotions,
        relatedPromiseId: input.relatedPromiseId,
        durationSec: input.durationSec,
      };
      setState((prev) => ({
        ...prev,
        logs: [...prev.logs, newLog],
      }));
      return newLog;
    },
    [activeCycle.id, currentDay]
  );

  const deleteLog = useCallback((logId: string) => {
    setState((prev) => ({
      ...prev,
      logs: prev.logs.filter((l) => l.id !== logId),
    }));
  }, []);

  const updateLog = useCallback(
    (
      logId: string,
      patch: { rawText: string; emotions: string[]; createdAt: string; clearReframe?: boolean }
    ) => {
      setState((prev) => ({
        ...prev,
        logs: prev.logs.map((l) =>
          l.id === logId
            ? {
                ...l,
                rawText: patch.rawText.trim(),
                emotions: patch.emotions,
                createdAt: patch.createdAt,
                reframedText: patch.clearReframe ? undefined : l.reframedText,
              }
            : l
        ),
      }));
    },
    []
  );

  const setCyclePhase = useCallback(
    (phase: CyclePhase) => {
      setState((prev) => ({
        ...prev,
        cycles: prev.cycles.map((c) => (c.id === activeCycle.id ? { ...c, phase } : c)),
      }));
    },
    [activeCycle.id]
  );

  const setSimulatedDay = useCallback(
    (day: number | undefined) => {
      setState((prev) => ({
        ...prev,
        cycles: prev.cycles.map((c) => {
          if (c.id !== activeCycle.id) return c;
          let nextPhase = c.phase;
          if (typeof day === 'number' && c.phase !== 'paused') {
            if (day <= 7) nextPhase = 'observe';
            else if (day <= 13) nextPhase = 'execute';
            else nextPhase = 'wrapup';
          }
          return { ...c, simulatedDay: day, phase: nextPhase };
        }),
      }));
    },
    [activeCycle.id]
  );

  const toggleHighPerformanceWeek = useCallback(
    (value: boolean) => {
      setState((prev) => ({
        ...prev,
        cycles: prev.cycles.map((c) =>
          c.id === activeCycle.id ? { ...c, isHighPerformanceWeek: value } : c
        ),
      }));
    },
    [activeCycle.id]
  );

  const saveWeek2Promises = useCallback(
    (items: Omit<WeeklyPromise, 'id' | 'cycleId' | 'completedCount' | 'tenSecCount'>[]) => {
      const created: WeeklyPromise[] = items.map((item, idx) => ({
        ...item,
        id: `promise-${Date.now()}-${idx}`,
        cycleId: activeCycle.id,
        completedCount: 0,
        tenSecCount: 0,
      }));
      setState((prev) => ({
        ...prev,
        promises: [...prev.promises.filter((p) => p.cycleId !== activeCycle.id), ...created],
        cycles: prev.cycles.map((c) =>
          c.id === activeCycle.id
            ? { ...c, phase: 'execute', simulatedDay: c.simulatedDay ? Math.max(8, c.simulatedDay) : 8 }
            : c
        ),
      }));
    },
    [activeCycle.id]
  );

  const completePromise = useCallback(
    (promiseId: string, note?: string, emotions: string[] = []) => {
      const target = activePromises.find((p) => p.id === promiseId);
      setState((prev) => {
        const nextPromises = prev.promises.map((p) =>
          p.id === promiseId ? { ...p, completedCount: p.completedCount + 1 } : p
        );
        const nextCycles = prev.cycles.map((c) =>
          c.id === activeCycle.id ? { ...c, trustCount: c.trustCount + 1 } : c
        );
        const newLog: ObservationLog = {
          id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          cycleId: activeCycle.id,
          dayNumber: currentDay,
          createdAt: new Date().toISOString(),
          logType: 'execution',
          rawText: note?.trim()
            ? `[${target?.title ?? '약속'}] ${note.trim()}`
            : `[${target?.title ?? '약속'}] 약속을 지켰다.`,
          emotions,
          relatedPromiseId: promiseId,
        };
        return {
          ...prev,
          promises: nextPromises,
          cycles: nextCycles,
          logs: [...prev.logs, newLog],
        };
      });
    },
    [activeCycle.id, activePromises, currentDay]
  );

  const undoPromiseCompletion = useCallback(
    (promiseId: string) => {
      setState((prev) => {
        const target = prev.promises.find((p) => p.id === promiseId);
        if (!target || target.completedCount <= 0) return prev;
        const nextPromises = prev.promises.map((p) =>
          p.id === promiseId ? { ...p, completedCount: Math.max(0, p.completedCount - 1) } : p
        );
        const nextCycles = prev.cycles.map((c) =>
          c.id === activeCycle.id ? { ...c, trustCount: Math.max(0, c.trustCount - 1) } : c
        );
        // 가장 최근 해당 약속 execution 로그 1건도 함께 되돌림
        let removed = false;
        const nextLogs = [...prev.logs]
          .reverse()
          .filter((l) => {
            if (!removed && l.logType === 'execution' && l.relatedPromiseId === promiseId) {
              removed = true;
              return false;
            }
            return true;
          })
          .reverse();
        return {
          ...prev,
          promises: nextPromises,
          cycles: nextCycles,
          logs: nextLogs,
        };
      });
    },
    [activeCycle.id]
  );

  const recordTenSecStop = useCallback(
    (promiseId: string | undefined, durationSec: number, note: string, emotions: string[]) => {
      const target = activePromises.find((p) => p.id === promiseId);
      setState((prev) => {
        const nextPromises = promiseId
          ? prev.promises.map((p) =>
              p.id === promiseId ? { ...p, tenSecCount: p.tenSecCount + 1 } : p
            )
          : prev.promises;
        const nextCycles = prev.cycles.map((c) =>
          c.id === activeCycle.id ? { ...c, trustCount: c.trustCount + 1 } : c
        );
        const label = target ? `[${target.title}] ` : '';
        const newLog: ObservationLog = {
          id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          cycleId: activeCycle.id,
          dayNumber: currentDay,
          createdAt: new Date().toISOString(),
          logType: 'ten_sec_stop',
          rawText: note.trim()
            ? `${label}${durationSec}초 버티고 멈춤 — ${note.trim()}`
            : `${label}${durationSec}초 버티고 멋지게 멈췄다.`,
          emotions,
          relatedPromiseId: promiseId,
          durationSec,
        };
        return {
          ...prev,
          promises: nextPromises,
          cycles: nextCycles,
          logs: [...prev.logs, newLog],
        };
      });
    },
    [activeCycle.id, activePromises, currentDay]
  );

  const addReward = useCallback(
    (title: string, meaningNote: string) => {
      const reward: RewardRecord = {
        id: `reward-${Date.now()}`,
        cycleId: activeCycle.id,
        title: title.trim(),
        meaningNote: meaningNote.trim() || '이번 주 애쓴 나를 위한 선물',
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        rewards: [reward, ...prev.rewards],
      }));
      return reward;
    },
    [activeCycle.id]
  );

  const saveAIReport = useCallback(
    (scope: 'week1' | 'full14', rawMarkdown: string) => {
      const report: AIAnalysisReport = {
        id: `ai-${Date.now()}`,
        cycleId: activeCycle.id,
        scope,
        rawMarkdown,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        aiReports: [report, ...prev.aiReports],
      }));
      return report;
    },
    [activeCycle.id]
  );

  const startNextCycle = useCallback(() => {
    const next = createInitialCycle(activeCycle.cycleNumber + 1);
    setState((prev) => ({
      ...prev,
      cycles: [...prev.cycles, next],
      activeCycleId: next.id,
    }));
  }, [activeCycle.cycleNumber]);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const loadDemoData = useCallback(() => {
    setState((prev) => {
      const demo = createDemoState();
      return {
        ...demo,
        settings: {
          ...demo.settings,
          geminiApiKey: prev.settings.geminiApiKey,
        },
      };
    });
  }, []);

  const resetAllData = useCallback(() => {
    setState(createInitialState());
  }, []);

  const exportJson = useCallback(() => {
    return JSON.stringify(state, null, 2);
  }, [state]);

  const importJson = useCallback((jsonText: string) => {
    const parsed = JSON.parse(jsonText) as AppState;
    if (!parsed || !Array.isArray(parsed.cycles)) {
      throw new Error('올바른 비빌구석 백업 파일이 아닙니다.');
    }
    setState(parsed);
  }, []);

  return {
    state,
    activeCycle,
    currentDay,
    activeLogs,
    activePromises,
    completeOnboarding,
    restartObserveFromToday,
    addLog,
    updateLog,
    deleteLog,
    setCyclePhase,
    setSimulatedDay,
    toggleHighPerformanceWeek,
    saveWeek2Promises,
    completePromise,
    undoPromiseCompletion,
    recordTenSecStop,
    addReward,
    saveAIReport,
    startNextCycle,
    updateSettings,
    loadDemoData,
    resetAllData,
    exportJson,
    importJson,
  };
}
