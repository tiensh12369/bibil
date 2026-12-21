import { AppState } from '../types';

export function createDemoState(): AppState {
  const cycleId = 'cycle-demo-1';
  const now = Date.now();
  const hour = 3600 * 1000;
  const day = 24 * hour;

  const start = new Date(now - 6 * day);
  const startDate = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}-${String(start.getDate()).padStart(2, '0')}`;

  return {
    hasOnboarded: true,
    activeCycleId: cycleId,
    cycles: [
      {
        id: cycleId,
        cycleNumber: 1,
        startDate,
        phase: 'observe',
        isHighPerformanceWeek: false,
        trustCount: 3,
        simulatedDay: 7,
      },
    ],
    logs: [
      {
        id: 'demo-1',
        cycleId,
        dayNumber: 1,
        createdAt: new Date(now - 6 * day + 2 * hour).toISOString(),
        logType: 'observation',
        rawText: '알람보다 10분 일찍 눈이 떠졌다. 창문 열고 찬 공기 마시니까 기분이 꽤 상쾌했다.',
        emotions: ['기쁨', '편안'],
      },
      {
        id: 'demo-2',
        cycleId,
        dayNumber: 2,
        createdAt: new Date(now - 5 * day + 4 * hour).toISOString(),
        logType: 'observation',
        rawText: '점심 차리기 귀찮아서 시리얼에 우유만 부어 먹었다. 설거지 적어서 편함.',
        emotions: ['귀찮음', '편안'],
      },
      {
        id: 'demo-3',
        cycleId,
        dayNumber: 3,
        createdAt: new Date(now - 4 * day + 5 * hour).toISOString(),
        logType: 'observation',
        rawText: '숏폼 영상을 40분 넘게 계속 넘겨봤다. 재미있어서라기보다 왠지 마음이 조급한 느낌.',
        emotions: ['긴장', '불안'],
      },
      {
        id: 'demo-4',
        cycleId,
        dayNumber: 4,
        createdAt: new Date(now - 3 * day + 3 * hour).toISOString(),
        logType: 'observation',
        rawText: '오전 11시 반에 일어났다. 난 진짜 게으르다.',
        reframedText: "오전 11시 반에 일어났다. 그리고 '난 진짜 게으르다'라는 생각이 들었다.",
        emotions: ['우울', '짜증'],
      },
      {
        id: 'demo-5',
        cycleId,
        dayNumber: 5,
        createdAt: new Date(now - 2 * day + 6 * hour).toISOString(),
        logType: 'observation',
        rawText: '책상에 오래 앉아 있기 답답해서 동네 카페로 자리 옮겨서 1시간 작업했다.',
        emotions: ['편안'],
      },
      {
        id: 'demo-6',
        cycleId,
        dayNumber: 6,
        createdAt: new Date(now - 1 * day + 4 * hour).toISOString(),
        logType: 'observation',
        rawText: '저녁에 책 읽으려다 집중이 안 돼서 덮고 동네 한 바퀴 15분 걸었다.',
        emotions: ['불안', '편안'],
      },
      {
        id: 'demo-7',
        cycleId,
        dayNumber: 7,
        createdAt: new Date(now - 2 * hour).toISOString(),
        logType: 'observation',
        rawText: '별일 없는데 오후에 기분이 훅 가라앉았다. 이유는 모르겠음. 따뜻한 차 한 잔 마셨다.',
        emotions: ['모르겠음', '우울'],
      },
    ],
    promises: [],
    rewards: [],
    aiReports: [],
    settings: {
      geminiApiKey: '',
      hapticEnabled: true,
      theme: 'light',
      customQuickChips: [
        '방금 일어남',
        '밥 먹음',
        '유튜브/넷플 봄',
        '그냥 누워있음',
        '하기 싫음',
        '일/공부함',
        '산책/운동함',
      ],
    },
  };
}
