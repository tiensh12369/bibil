export type CyclePhase = 'observe' | 'plan' | 'execute' | 'wrapup' | 'paused';

export interface Cycle {
  id: string;
  cycleNumber: number;
  startDate: string; // YYYY-MM-DD
  phase: CyclePhase;
  isHighPerformanceWeek: boolean;
  trustCount: number;
  simulatedDay?: number; // 1..14 override for easy testing
}

export type LogType = 'observation' | 'execution' | 'ten_sec_stop' | 'skip_reason';

export interface ObservationLog {
  id: string;
  cycleId: string;
  dayNumber: number; // 1..14
  createdAt: string; // ISO string
  logType: LogType;
  rawText: string;
  reframedText?: string;
  emotions: string[];
  relatedPromiseId?: string;
  durationSec?: number;
}

export interface WeeklyPromise {
  id: string;
  cycleId: string;
  title: string;
  baselineCount: number;
  targetCount: number;
  completedCount: number;
  tenSecCount: number;
  hadDiscomfortCheck: boolean;
}

export interface RewardRecord {
  id: string;
  cycleId: string;
  title: string;
  meaningNote: string;
  createdAt: string;
}

export interface AIAnalysisReport {
  id: string;
  cycleId: string;
  scope: 'week1' | 'full14';
  rawMarkdown: string;
  createdAt: string;
}

export interface AppSettings {
  geminiApiKey: string;
  hapticEnabled: boolean;
  customQuickChips: string[];
  theme: 'light' | 'dark';
}

export interface AppState {
  hasOnboarded: boolean;
  cycles: Cycle[];
  activeCycleId: string;
  logs: ObservationLog[];
  promises: WeeklyPromise[];
  rewards: RewardRecord[];
  aiReports: AIAnalysisReport[];
  settings: AppSettings;
}

export interface EmotionItem {
  id: string;
  label: string;
  emoji: string;
  color: string;
}

export const EMOTIONS: EmotionItem[] = [
  { id: '편안', label: '편안', emoji: '🌿', color: 'bg-[#E6EFE9] text-[#35594A] border-[#C5DDD0]' },
  { id: '기쁨', label: '기쁨', emoji: '☀️', color: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]' },
  { id: '긴장', label: '긴장', emoji: '⚡', color: 'bg-[#FFEDD5] text-[#9A3412] border-[#FED7AA]' },
  { id: '귀찮음', label: '귀찮음', emoji: '🫠', color: 'bg-[#F3EFEA] text-[#57534E] border-[#E2D9CE]' },
  { id: '우울', label: '우울', emoji: '🌧️', color: 'bg-[#E8EEF5] text-[#334E68] border-[#CBD8E6]' },
  { id: '짜증', label: '짜증', emoji: '🔥', color: 'bg-[#FEE2E2] text-[#991B1B] border-[#FECACA]' },
  { id: '불안', label: '불안', emoji: '🫧', color: 'bg-[#F3E8FF] text-[#6B21A8] border-[#E9D5FF]' },
  { id: '모르겠음', label: '모르겠음', emoji: '😶', color: 'bg-[#EFECE6] text-[#57534E] border-[#DFD8CC]' },
];

export const DEFAULT_QUICK_CHIPS = [
  '방금 일어남',
  '밥 먹음',
  '유튜브/넷플 봄',
  '그냥 누워있음',
  '하기 싫음',
  '일/공부함',
  '산책/운동함',
];

export const REWARD_SUGGESTIONS = [
  '좋아하는 빵·디저트 먹기',
  '나를 위해 깨끗한 방 선물하기',
  '좋아하는 노래 틀고 반신욕',
  '혼자 야무지게 데이트 코스 가기',
  '과자 먹으며 넷플릭스 정주행',
  '좋아하는 카페에서 멍 때리기',
];
