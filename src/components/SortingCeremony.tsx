import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { evaluateSortingHouse, HOUSE_INFO, SORTING_QUESTIONS } from '../data/sortingQuiz';
import { playChime } from '../services/soundEffects';
import type { HogwartsHouse, PlayerProfile } from '../types/game';
import { HouseCrestSvg } from './visuals/NpcPortrait';

interface SortingCeremonyProps {
  player: PlayerProfile;
  soundEnabled: boolean;
  onCompleteSorting: (house: HogwartsHouse, monologue: string) => void;
}

export const SortingCeremony: React.FC<SortingCeremonyProps> = ({
  player,
  soundEnabled,
  onCompleteSorting,
}) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [revealResult, setRevealResult] = useState<{
    house: HogwartsHouse;
    personalizedNote: string;
  } | null>(null);

  const currentQuestion = SORTING_QUESTIONS[stepIndex];

  const handleSelectOption = (optionId: string) => {
    playChime('page', soundEnabled);
    const updated = { ...answers, [currentQuestion.id]: optionId };
    setAnswers(updated);

    if (stepIndex < SORTING_QUESTIONS.length - 1) {
      setStepIndex(stepIndex + 1);
    } else {
      const evaluation = evaluateSortingHouse(updated, player);
      playChime('sorting', soundEnabled);
      setRevealResult({
        house: evaluation.house,
        personalizedNote: evaluation.personalizedNote,
      });
    }
  };

  if (revealResult) {
    const info = HOUSE_INFO[revealResult.house];
    const fullMonologue = `${revealResult.personalizedNote}\n\n"${info.hatSpeech}"`;

    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0B0A09] px-4 py-10">
        <img
          src="/src/assets/images/great_hall_candles_1797679640015.jpg"
          alt="Đại Sảnh Đường Hogwarts"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0A09] via-[#0B0A09]/75 to-[#0B0A09]/70" />

        <div className="relative z-10 w-full max-w-2xl rounded-2xl border border-[#C59B27]/40 bg-[#141210]/95 p-6 shadow-2xl md:p-10">
          <div className="flex flex-col items-center text-center">
            <div className="mb-5 flex items-center gap-5">
              <img
                src="/src/assets/images/sorting_hat_pedestal_1797679641835.jpg"
                alt="Chiếc Mũ Phân Loại"
                referrerPolicy="no-referrer"
                className="h-24 w-24 rounded-xl border border-[#C59B27]/40 object-cover"
              />
              <HouseCrestSvg house={revealResult.house} className="h-20 w-20" />
            </div>

            <p className="text-xs text-[#C59B27]">Lễ Phân Loại · Năm học 1991–1992</p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#F5ECD8] md:text-4xl">
              {info.name}
            </h2>
            <p className="mt-1 text-xs text-[#A99E8D]">
              Người sáng lập: {info.founder} · Màu truyền thống: {info.colors}
            </p>

            <div className="mt-6 w-full rounded-xl border border-[#C59B27]/20 bg-[#1B1814] p-5 text-left">
              <p className="whitespace-pre-line text-sm leading-relaxed text-[#EAE0D0]">
                {fullMonologue}
              </p>
              <p className="mt-4 border-t border-[#C59B27]/15 pt-3 text-xs italic text-[#C9BDA9]">
                {info.motto}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onCompleteSorting(revealResult.house, fullMonologue)}
              className="mt-7 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#C59B27] px-6 py-2.5 text-sm font-semibold text-[#0B0A09] transition-colors hover:bg-[#E0BA53]"
            >
              <Sparkles className="h-4 w-4" />
              Bước tới bàn Nhà {info.name} (+10 điểm khởi đầu)
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0B0A09] px-4 py-10">
      <img
        src="/src/assets/images/great_hall_candles_1797679640015.jpg"
        alt="Đại Sảnh Đường"
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover opacity-25"
      />
      <div className="absolute inset-0 bg-[#0B0A09]/75" />

      <div className="relative z-10 w-full max-w-3xl rounded-2xl border border-[#C59B27]/35 bg-[#141210]/95 p-6 md:p-9">
        <div className="flex flex-col gap-6 md:flex-row md:items-center">
          <img
            src="/src/assets/images/sorting_hat_pedestal_1797679641835.jpg"
            alt="Chiếc Mũ Phân Loại"
            referrerPolicy="no-referrer"
            className="h-28 w-28 shrink-0 rounded-xl border border-[#C59B27]/35 object-cover"
          />
          <div>
            <p className="font-mono-tabular text-xs text-[#C59B27]">
              Tình huống {stepIndex + 1} / {SORTING_QUESTIONS.length} · Đọc tâm trí {player.fullName}
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#F5ECD8]">
              {currentQuestion.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#C9BDA9]">
              {currentQuestion.scenario}
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-3">
          {currentQuestion.options.map((opt, idx) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleSelectOption(opt.id)}
              className="flex min-h-[48px] w-full items-start gap-3 rounded-xl border border-[#C59B27]/20 bg-[#1B1814] px-4 py-3.5 text-left text-sm text-[#EAE0D0] transition-colors hover:border-[#C59B27] hover:bg-[#231F1A]"
            >
              <span className="font-mono-tabular mt-0.5 text-xs font-semibold text-[#C59B27]">
                0{idx + 1}.
              </span>
              <span>{opt.text}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
