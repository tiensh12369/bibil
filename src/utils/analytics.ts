import { ObservationLog, WeeklyPromise } from '../types';

export interface EmotionStat {
  emotion: string;
  count: number;
  ratio: number;
}

export interface EmotionPattern {
  emotion: string;
  count: number;
  sampleActivities: string[];
}

export interface BaselineCandidate {
  title: string;
  count: number;
}

export interface WeekSummary {
  totalLogs: number;
  activeDays: number;
  emotionStats: EmotionStat[];
  patterns: EmotionPattern[];
  baselineCandidates: BaselineCandidate[];
  reframedCount: number;
  tenSecCount: number;
}

const ACTIVITY_EXTRACTORS: { title: string; pattern: RegExp }[] = [
  { title: '일찍 일어나기 / 기상 기록', pattern: /일어났|기상|일어남/ },
  { title: '밥 챙겨 먹기', pattern: /밥|식사|고구마|라면|아침|점심|저녁|먹었|먹음/ },
  { title: '산책·운동하기', pattern: /걷기|산책|운동|뛰|헬스|스트레칭|요가/ },
  { title: '공부·작업하기', pattern: /공부|일했|작업|대본|글|책|독서|코딩|정리/ },
  { title: '방 치우기·청소', pattern: /청소|정리|설거지|빨래/ },
];

export function summarizeLogs(logs: ObservationLog[]): WeekSummary {
  const totalLogs = logs.length;
  const uniqueDays = new Set(logs.map((l) => l.dayNumber));
  const emotionMap = new Map<string, ObservationLog[]>();

  let reframedCount = 0;
  let tenSecCount = 0;

  for (const log of logs) {
    if (log.reframedText) reframedCount += 1;
    if (log.logType === 'ten_sec_stop') tenSecCount += 1;
    for (const em of log.emotions) {
      const list = emotionMap.get(em) ?? [];
      list.push(log);
      emotionMap.set(em, list);
    }
  }

  const totalEmotionTags = Array.from(emotionMap.values()).reduce((sum, list) => sum + list.length, 0);

  const emotionStats: EmotionStat[] = Array.from(emotionMap.entries())
    .map(([emotion, list]) => ({
      emotion,
      count: list.length,
      ratio: totalEmotionTags > 0 ? Math.round((list.length / totalEmotionTags) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count);

  const patterns: EmotionPattern[] = emotionStats.slice(0, 4).map(({ emotion, count }) => {
    const items = emotionMap.get(emotion) ?? [];
    const samples = items
      .slice(-3)
      .reverse()
      .map((l) => l.reframedText || l.rawText);
    return {
      emotion,
      count,
      sampleActivities: samples,
    };
  });

  const baselineCandidates: BaselineCandidate[] = ACTIVITY_EXTRACTORS.map(({ title, pattern }) => {
    const matchingDays = new Set(
      logs.filter((l) => pattern.test(l.rawText)).map((l) => l.dayNumber)
    );
    const matchCount = logs.filter((l) => pattern.test(l.rawText)).length;
    return {
      title,
      count: Math.min(7, Math.max(matchingDays.size, matchCount > 0 ? 1 : 0)),
    };
  }).filter((c) => c.count > 0);

  return {
    totalLogs,
    activeDays: uniqueDays.size,
    emotionStats,
    patterns,
    baselineCandidates,
    reframedCount,
    tenSecCount,
  };
}

export function evaluateWrapupBranch(
  promises: WeeklyPromise[],
  isHighPerformanceWeek: boolean
): 'high_perf' | 'achieved' | 'missed' {
  if (isHighPerformanceWeek) return 'high_perf';
  if (promises.length === 0) return 'achieved';

  const totalTarget = promises.reduce((sum, p) => sum + Math.max(p.targetCount, 1), 0);
  const totalDone = promises.reduce((sum, p) => sum + p.completedCount + p.tenSecCount, 0);
  const ratio = totalDone / totalTarget;

  return ratio >= 0.7 ? 'achieved' : 'missed';
}
