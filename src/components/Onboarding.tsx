import React, { useState } from 'react';
import { Flame, ArrowRight, Sparkles } from 'lucide-react';
import { CampfireGlow } from './CampfireGlow';

interface OnboardingProps {
  onStart: () => void;
  onLoadDemo: () => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({ onStart, onLoadDemo }) => {
  const [step, setStep] = useState<0 | 1>(0);

  return (
    <div className="flex flex-col justify-between h-[100dvh] px-6 pt-safe pb-safe bg-[#FAF7F2]">
      <div className="pt-8">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F3EDE4] text-[#9A5226] text-xs font-medium">
          <Flame className="w-3.5 h-3.5" />
          <span>비빌구석 · 14일 루프</span>
        </div>
      </div>

      <div className="my-auto py-8">
        {step === 0 ? (
          <div className="space-y-5">
            <CampfireGlow size="lg" intensity={5} />
            <h1 className="text-[26px] leading-[1.35] font-bold tracking-tight text-[#292524]">
              나를 몰아세우지 않아도
              <br />
              괜찮습니다.
            </h1>
            <p className="text-[15px] leading-relaxed text-[#57534E]">
              더 나아지기 위해 스스로를 판단하고 비난하지 않아도 돼요.
              앞으로 14일 동안은 <strong className="text-[#292524]">나를 알고, 신뢰하고, 편안해지는</strong>{' '}
              연습만 함께 할게요.
            </p>
            <div className="rounded-2xl bg-white border border-[#EDE6DC] p-4 space-y-2 text-sm text-[#57534E]">
              <p className="font-semibold text-[#292524]">비빌구석의 3가지 약속</p>
              <p>• 빨간 실패 표시나 스트릭 끊김이 없어요.</p>
              <p>• 욕을 적어도, 아무것도 못 해도 모두 좋은 데이터예요.</p>
              <p>• 죽어도 하기 싫으면 딱 10초만 하고 멋지게 멈춰요.</p>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="w-16 h-16 rounded-3xl bg-[#E6EFE9] flex items-center justify-center">
              <Sparkles className="w-8 h-8 text-[#35594A]" />
            </div>
            <h1 className="text-[26px] leading-[1.35] font-bold tracking-tight text-[#292524]">
              첫 7일은 목표 없이
              <br />
              잠복 수사하듯 관찰만 해요.
            </h1>
            <p className="text-[15px] leading-relaxed text-[#57534E]">
              관찰을 시작하면 괜히 더 열심히 살게 되곤 해요.
              그러지 말고 <strong className="text-[#292524]">지금 있는 그대로의 나</strong>를
              카톡 보내듯 가볍게 적어보세요.
            </p>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-2xl bg-white border border-[#EDE6DC] p-3.5">
                <span className="text-[#C26D3A] font-bold">1주차 (Day 1~7)</span>
                <p className="mt-1 text-[#57534E] leading-snug">판단 없이 행동과 감정만 기록</p>
              </div>
              <div className="rounded-2xl bg-white border border-[#EDE6DC] p-3.5">
                <span className="text-[#35594A] font-bold">2주차 (Day 8~14)</span>
                <p className="mt-1 text-[#57534E] leading-snug">지난주 실적 그대로 약속 & 10초 룰</p>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="space-y-2.5 pb-4">
        {step === 0 ? (
          <button
            type="button"
            onClick={() => setStep(1)}
            className="w-full py-4 rounded-2xl bg-[#292524] text-[#FAF7F2] font-semibold text-[15px] flex items-center justify-center gap-2 active:scale-[0.99] transition"
          >
            <span>다음</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={onStart}
              className="w-full py-4 rounded-2xl bg-[#C26D3A] text-white font-semibold text-[15px] active:scale-[0.99] transition shadow-sm"
            >
              1주차 관찰 시작하기
            </button>
            <button
              type="button"
              onClick={onLoadDemo}
              className="w-full py-3 rounded-2xl bg-transparent text-[#78716C] text-xs font-medium active:bg-[#EDE6DC]/60"
            >
              먼저 7일 체험 데이터로 둘러보기
            </button>
          </>
        )}
      </div>
    </div>
  );
};
