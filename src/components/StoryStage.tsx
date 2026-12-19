import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, LogOut, MessageSquare, Send, Users } from 'lucide-react';
import { STORY_NODES } from '../data/chapters';
import { LOCATIONS } from '../data/locations';
import { getNpcsAtLocation, NPCS } from '../data/npcs';
import { formatDateLabel } from '../services/npcMemoryManager';
import type { GameState, SceneChoice } from '../types/game';
import { LocationBackdrop } from './visuals/LocationBackdrop';
import { HouseCrestSvg, NpcPortrait } from './visuals/NpcPortrait';

interface StoryStageProps {
  state: GameState;
  isProcessing: boolean;
  onSelectChoice: (choice: SceneChoice) => void;
  onSubmitFreeAction: (text: string) => void;
  onSelectNpc: (npcId: string | null) => void;
}

export const StoryStage: React.FC<StoryStageProps> = ({
  state,
  isProcessing,
  onSelectChoice,
  onSubmitFreeAction,
  onSelectNpc,
}) => {
  const [freeInput, setFreeInput] = useState('');
  const logEndRef = useRef<HTMLDivElement | null>(null);

  const loc = LOCATIONS[state.currentLocation] || LOCATIONS.great_hall;
  const currentNode = STORY_NODES[state.currentSceneId];
  const presentNpcs = getNpcsAtLocation(
    state.currentLocation,
    state.gameDate.timeOfDay,
    state.currentChapter,
    state.house
  );

  const latestTurn = state.dialogueLog[state.dialogueLog.length - 1];
  const displayedNpcId = state.activeNpcId || latestTurn?.speakerNpcId || null;
  const displayedNpc = displayedNpcId ? NPCS[displayedNpcId] : null;
  const displayedMood =
    latestTurn && latestTurn.speakerNpcId === displayedNpcId ? latestTurn.mood : 'neutral';

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [state.dialogueLog.length]);

  const handleFreeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isProcessing || !freeInput.trim()) return;
    const text = freeInput.trim();
    setFreeInput('');
    onSubmitFreeAction(text);
  };

  return (
    <div className="space-y-5">
      {/* Large Atmospheric Scene Frame */}
      <div className="relative overflow-hidden rounded-2xl border border-[#C59B27]/25 bg-[#12100E]">
        <div className="relative h-64 w-full sm:h-80 md:h-96">
          <LocationBackdrop
            locationId={state.currentLocation}
            timeOfDay={state.gameDate.timeOfDay}
            house={state.house}
            className="h-full w-full"
          />

          {/* Top Scene Title & Date */}
          <div className="absolute inset-x-0 top-0 flex flex-wrap items-start justify-between gap-3 p-4 md:p-6">
            <div>
              <p className="text-xs text-[#E0BA53]">
                {currentNode?.title || `Chương ${state.currentChapter}`} · {formatDateLabel(state.gameDate)}
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-[#F5ECD8] md:text-2xl">
                {loc.name}
              </h2>
            </div>

            {state.house && (
              <div className="flex items-center gap-2 rounded-lg border border-[#C59B27]/35 bg-[#0B0A09]/80 px-3 py-1.5 backdrop-blur-sm">
                <HouseCrestSvg house={state.house} className="h-5 w-5" />
                <span className="font-mono-tabular text-xs font-semibold text-[#F5ECD8]">
                  {state.housePoints[state.house]} điểm
                </span>
              </div>
            )}
          </div>

          {/* Bottom Portrait + Present NPCs Strip */}
          <div className="absolute inset-x-0 bottom-0 flex flex-col justify-between gap-3 p-4 md:flex-row md:items-end md:p-6">
            {displayedNpc ? (
              <div className="flex items-end gap-3.5">
                <NpcPortrait
                  npcId={displayedNpc.id}
                  mood={displayedMood}
                  size="lg"
                />
                <div className="pb-1">
                  <div className="font-display text-base font-bold text-[#F5ECD8] md:text-lg">
                    {displayedNpc.name}
                  </div>
                  <div className="text-xs text-[#E0BA53]">{displayedNpc.title}</div>
                </div>
              </div>
            ) : (
              <p className="max-w-xl text-xs text-[#C9BDA9] md:text-sm">{loc.description}</p>
            )}

            {/* Clickable NPCs present in scene */}
            {presentNpcs.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[#C59B27]/20 bg-[#0B0A09]/80 p-2 backdrop-blur-sm">
                <Users className="mr-1 h-3.5 w-3.5 text-[#C59B27]" />
                {presentNpcs.map((npc) => {
                  const isActive = state.activeNpcId === npc.id;
                  return (
                    <button
                      key={npc.id}
                      type="button"
                      disabled={isProcessing}
                      onClick={() => onSelectNpc(isActive ? null : npc.id)}
                      className={`min-h-[34px] rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                        isActive
                          ? 'bg-[#C59B27] text-[#0B0A09]'
                          : 'bg-[#1B1814] text-[#EAE0D0] hover:bg-[#2A251E]'
                      }`}
                    >
                      {npc.name}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Narrative & Dialogue Box */}
        <div className="border-t border-[#C59B27]/20 bg-[#141210] p-5 md:p-6">
          <div className="max-h-72 space-y-4 overflow-y-auto pr-2">
            {state.dialogueLog.slice(-6).map((turn) => (
              <div key={turn.id} className="space-y-1.5 border-b border-[#C59B27]/10 pb-3.5 last:border-b-0 last:pb-0">
                {turn.playerActionText && (
                  <div className="text-xs italic text-[#C59B27]">
                    Bạn: “{turn.playerActionText}”
                  </div>
                )}
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-xs font-semibold text-[#E0BA53]">
                    {turn.speaker}
                  </span>
                </div>
                <p className="whitespace-pre-line text-sm leading-relaxed text-[#EAE0D0] md:text-[15px]">
                  {turn.text}
                </p>
              </div>
            ))}
            <div ref={logEndRef} />
          </div>

          {/* Choices Section */}
          <div className="mt-5 border-t border-[#C59B27]/15 pt-4">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-medium text-[#A99E8D]">
                {isProcessing ? 'Đang xử lý diễn biến...' : 'Lựa chọn tiếp theo'}
              </span>
              {state.activeNpcId && (
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => onSubmitFreeAction('Tôi xin phép rời đi trước.')}
                  className="inline-flex min-h-[34px] items-center gap-1 text-xs text-[#A99E8D] hover:text-[#F5ECD8]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Rời cuộc trò chuyện
                </button>
              )}
            </div>

            <div className="space-y-2.5">
              {state.currentChoices.map((choice, idx) => (
                <button
                  key={choice.id}
                  type="button"
                  disabled={isProcessing}
                  onClick={() => onSelectChoice(choice)}
                  className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl border border-[#C59B27]/25 bg-[#1B1814] px-4 py-3 text-left text-sm text-[#EAE0D0] transition-colors hover:border-[#C59B27] hover:bg-[#231F19] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span className="flex items-start gap-2.5">
                    <span className="font-mono-tabular mt-0.5 text-xs font-semibold text-[#C59B27]">
                      0{idx + 1}.
                    </span>
                    <span>{choice.text}</span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#C59B27]" />
                </button>
              ))}
            </div>

            {/* Free Action Input (Always present) */}
            <form onSubmit={handleFreeSubmit} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
              <div className="relative flex-1">
                <MessageSquare className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A99E8D]" />
                <input
                  type="text"
                  disabled={isProcessing}
                  value={freeInput}
                  onChange={(e) => setFreeInput(e.target.value)}
                  placeholder="Bạn muốn nói hoặc làm gì?"
                  className="min-h-[44px] w-full rounded-xl border border-[#C59B27]/30 bg-[#0E0C0A] py-2.5 pl-10 pr-4 text-sm text-[#EAE0D0] placeholder-[#7D7366] focus:border-[#C59B27] focus:outline-none disabled:opacity-50"
                />
              </div>
              <button
                type="submit"
                disabled={isProcessing || !freeInput.trim()}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#C59B27] px-5 py-2.5 text-sm font-semibold text-[#0B0A09] transition-colors hover:bg-[#E0BA53] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                Thực hiện
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
