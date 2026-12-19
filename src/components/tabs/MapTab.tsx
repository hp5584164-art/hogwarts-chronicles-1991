import React from 'react';
import { Compass, Lock, MapPin, Users } from 'lucide-react';
import { LOCATIONS } from '../../data/locations';
import { getNpcsAtLocation } from '../../data/npcs';
import type { GameState } from '../../types/game';

interface MapTabProps {
  state: GameState;
  onTravel: (locationId: string) => void;
}

export const MapTab: React.FC<MapTabProps> = ({ state, onTravel }) => {
  const allLocations = Object.values(LOCATIONS);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#C59B27]/20 bg-[#141210] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#F5ECD8]">
              Bản đồ Thế giới Phù thủy & Lâu đài Hogwarts
            </h2>
            <p className="mt-1 text-xs text-[#A99E8D]">
              Vị trí hiện tại: {LOCATIONS[state.currentLocation]?.name} · Một số khu vực bị giới hạn bởi nội quy hoặc tiến trình năm học 1991.
            </p>
          </div>
          <Compass className="h-5 w-5 text-[#C59B27]" />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {allLocations.map((loc) => {
          const isCurrent = state.currentLocation === loc.id;
          const access = loc.accessCheck ? loc.accessCheck(state) : { allowed: true };
          const present = access.allowed
            ? getNpcsAtLocation(loc.id, state.gameDate.timeOfDay, state.currentChapter, state.house)
            : [];

          return (
            <div
              key={loc.id}
              className={`flex flex-col justify-between rounded-xl border p-5 ${
                isCurrent
                  ? 'border-[#C59B27] bg-[#1D1913]'
                  : access.allowed
                    ? 'border-[#C59B27]/20 bg-[#141210]'
                    : 'border-[#C59B27]/10 bg-[#110F0D] opacity-75'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-semibold text-[#F5ECD8]">
                      {loc.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#C59B27]">{loc.shortSubtitle}</p>
                  </div>
                  {isCurrent ? (
                    <MapPin className="h-4 w-4 shrink-0 text-[#E0BA53]" />
                  ) : !access.allowed ? (
                    <Lock className="h-4 w-4 shrink-0 text-[#A99E8D]" />
                  ) : null}
                </div>

                <p className="mt-3 text-xs leading-relaxed text-[#C9BDA9]">
                  {loc.description}
                </p>

                {present.length > 0 && (
                  <div className="mt-3 flex items-start gap-1.5 text-xs text-[#E0BA53]">
                    <Users className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>
                      Đang có mặt: {present.map((n) => n.name).join(', ')}
                    </span>
                  </div>
                )}

                {!access.allowed && access.reason && (
                  <p className="mt-3 text-xs italic text-[#FCA5A5]/85">{access.reason}</p>
                )}
              </div>

              <div className="mt-4 border-t border-[#C59B27]/12 pt-3">
                {isCurrent ? (
                  <span className="text-xs font-semibold text-[#E0BA53]">
                    Đang đứng tại đây
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={!access.allowed}
                    onClick={() => onTravel(loc.id)}
                    className={`min-h-[40px] w-full rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
                      access.allowed
                        ? 'border border-[#C59B27]/40 bg-[#1B1814] text-[#F5ECD8] hover:bg-[#C59B27]/20'
                        : 'cursor-not-allowed border border-[#C59B27]/10 bg-[#0E0C0A] text-[#6B6358]'
                    }`}
                  >
                    {access.allowed ? 'Di chuyển tới đây' : 'Chưa thể tiếp cận'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
