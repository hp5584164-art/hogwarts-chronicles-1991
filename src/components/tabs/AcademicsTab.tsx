import React from 'react';
import { Award, BookOpen, PenTool, Sparkles } from 'lucide-react';
import { HOUSE_INFO } from '../../data/sortingQuiz';
import type { GameState, HogwartsHouse, SubjectId } from '../../types/game';

interface AcademicsTabProps {
  state: GameState;
  onAttendSubject: (subjectId: SubjectId, mode: 'lesson' | 'homework' | 'practice') => void;
}

export const AcademicsTab: React.FC<AcademicsTabProps> = ({ state, onAttendSubject }) => {
  const houses: HogwartsHouse[] = ['gryffindor', 'slytherin', 'ravenclaw', 'hufflepuff'];
  const subjects = Object.values(state.skills);
  const classesUnlocked = state.currentChapter >= 5;

  return (
    <div className="space-y-6">
      {/* House Points Scoreboard */}
      <div className="rounded-xl border border-[#C59B27]/25 bg-[#141210] p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-[#F5ECD8]">
            Cúp Nhà Hogwarts (1991–1992)
          </h2>
          <Award className="h-5 w-5 text-[#E0BA53]" />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          {houses.map((h) => {
            const info = HOUSE_INFO[h];
            const isPlayerHouse = state.house === h;
            return (
              <div
                key={h}
                className={`rounded-lg border p-3.5 ${
                  isPlayerHouse
                    ? 'border-[#C59B27] bg-[#1D1913]'
                    : 'border-[#C59B27]/15 bg-[#1B1814]'
                }`}
              >
                <div className="flex items-center justify-between text-xs text-[#C9BDA9]">
                  <span>{info.name}</span>
                  {isPlayerHouse && <span className="text-[#E0BA53]">Nhà bạn</span>}
                </div>
                <div className="font-mono-tabular mt-1 text-2xl font-bold text-[#F5ECD8]">
                  {state.housePoints[h]}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {!classesUnlocked && (
        <div className="rounded-xl border border-[#C59B27]/20 bg-[#1B1814] p-4 text-sm text-[#E0BA53]">
          Các lớp học chính khóa bắt đầu sau khi bạn hoàn thành Lễ Phân Loại tại Đại Sảnh Đường (Chương 5).
        </div>
      )}

      {/* 8 Subjects */}
      <div className="grid gap-4 md:grid-cols-2">
        {subjects.map((sub) => (
          <div
            key={sub.id}
            className="flex flex-col justify-between rounded-xl border border-[#C59B27]/20 bg-[#141210] p-5"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-semibold text-[#F5ECD8]">
                    {sub.name}
                  </h3>
                  <p className="text-xs text-[#A99E8D]">{sub.professor}</p>
                </div>
                <div className="text-right">
                  <div className="font-mono-tabular text-xs font-semibold text-[#E0BA53]">
                    Cấp {sub.level} · {sub.xp} XP
                  </div>
                  <div className="text-xs text-[#A99E8D]">Xếp loại: {sub.grade}</div>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-3 text-xs text-[#C9BDA9]">
                <span className="font-mono-tabular">Đã học: {sub.lessonsAttended} tiết</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">Bài tập: {sub.assignmentsDone}</span>
              </div>

              {sub.learnedSpells.length > 0 && (
                <div className="mt-3 border-t border-[#C59B27]/10 pt-2.5 text-xs text-[#EAE0D0]">
                  <span className="text-[#C59B27]">Kỹ năng đã nắm: </span>
                  {sub.learnedSpells.join(' · ')}
                </div>
              )}
            </div>

            <div className="mt-4 flex flex-wrap gap-2 border-t border-[#C59B27]/12 pt-3">
              <button
                type="button"
                disabled={!classesUnlocked}
                onClick={() => onAttendSubject(sub.id, 'lesson')}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#C59B27]/40 bg-[#1B1814] px-3 py-1.5 text-xs font-medium text-[#E0BA53] hover:bg-[#C59B27]/15 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Tham gia lớp
              </button>
              <button
                type="button"
                disabled={!classesUnlocked}
                onClick={() => onAttendSubject(sub.id, 'practice')}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#C59B27]/25 bg-[#1B1814] px-3 py-1.5 text-xs font-medium text-[#EAE0D0] hover:border-[#C59B27] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Luyện phép
              </button>
              <button
                type="button"
                disabled={!classesUnlocked}
                onClick={() => onAttendSubject(sub.id, 'homework')}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#C59B27]/25 bg-[#1B1814] px-3 py-1.5 text-xs font-medium text-[#EAE0D0] hover:border-[#C59B27] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <PenTool className="h-3.5 w-3.5" />
                Làm bài tập
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
