import React from 'react';
import { NPCS } from '../../data/npcs';
import type { HogwartsHouse, NpcMood } from '../../types/game';

interface NpcPortraitProps {
  npcId: string;
  mood?: NpcMood;
  size?: 'sm' | 'md' | 'lg';
}

export const HouseCrestSvg: React.FC<{ house: HogwartsHouse | 'none'; className?: string }> = ({
  house,
  className = 'w-6 h-6',
}) => {
  const palette: Record<string, { bg: string; border: string; symbol: string }> = {
    gryffindor: { bg: '#5B1116', border: '#D4AF37', symbol: 'G' },
    slytherin: { bg: '#0E3F24', border: '#A7B8C2', symbol: 'S' },
    ravenclaw: { bg: '#152B5E', border: '#C59B27', symbol: 'R' },
    hufflepuff: { bg: '#6E4C0A', border: '#1C1915', symbol: 'H' },
    none: { bg: '#26211B', border: '#8D7B60', symbol: '✦' },
  };
  const c = palette[house] || palette.none;

  return (
    <svg viewBox="0 0 40 44" className={className} aria-hidden="true">
      <path
        d="M5 4 H35 V24 C35 33 20 40 20 40 C20 40 5 33 5 24 Z"
        fill={c.bg}
        stroke={c.border}
        strokeWidth="2.2"
      />
      <text
        x="20"
        y="26"
        textAnchor="middle"
        fill="#F5ECD8"
        fontSize="16"
        fontFamily="Cinzel, Georgia, serif"
        fontWeight="700"
      >
        {c.symbol}
      </text>
    </svg>
  );
};

export const NpcPortrait: React.FC<NpcPortraitProps> = ({
  npcId,
  mood = 'neutral',
  size = 'md',
}) => {
  const npc = NPCS[npcId];
  if (!npc) return null;

  const sizeClass =
    size === 'sm' ? 'w-12 h-12' : size === 'lg' ? 'w-28 h-28 md:w-32 md:h-32' : 'w-16 h-16';

  const hasGlasses = npc.id === 'harry_potter' || npc.id === 'albus_dumbledore' || npc.id === 'minerva_mcgonagall';
  const hasBeard = npc.id === 'albus_dumbledore' || npc.id === 'rubeus_hagrid';
  const hasTurban = npc.id === 'quirinus_quirrell';

  // Mouth path by emotional expression
  let mouthPath = 'M44 68 Q50 70 56 68';
  if (mood === 'happy') mouthPath = 'M43 66 Q50 74 57 66';
  else if (mood === 'angry') mouthPath = 'M43 71 Q50 66 57 71';
  else if (mood === 'worried' || mood === 'shy') mouthPath = 'M44 69 Q50 67 56 69';
  else if (mood === 'surprised') mouthPath = 'M47 68 A3 3 0 1 0 53 68 A3 3 0 1 0 47 68';

  const blushOpacity = mood === 'shy' ? 0.45 : 0;

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-lg border border-[#C59B27]/35 bg-[#15120F] ${sizeClass}`}
    >
      <svg viewBox="0 0 100 100" className="h-full w-full" aria-label={npc.name}>
        <defs>
          <radialGradient id={`bg_${npc.id}`} cx="50%" cy="35%" r="65%">
            <stop offset="0%" stopColor={npc.robeAccent} stopOpacity="0.45" />
            <stop offset="100%" stopColor="#0E0C0A" />
          </radialGradient>
        </defs>
        <rect width="100" height="100" fill={`url(#bg_${npc.id})`} />

        {/* Robe shoulders */}
        <path d="M18 100 C20 78 34 74 50 74 C66 74 80 78 82 100 Z" fill={npc.robeAccent} />
        <path d="M40 74 L50 86 L60 74" fill="#EAE0D0" opacity="0.85" />

        {/* Neck & Face */}
        <rect x="44" y="66" width="12" height="12" rx="4" fill="#E3C3A3" />
        <ellipse cx="50" cy="49" rx="19" ry="22" fill="#E8CBB0" />

        {/* Shy blush */}
        <ellipse cx="38" cy="55" rx="4" ry="2.2" fill="#D9534F" opacity={blushOpacity} />
        <ellipse cx="62" cy="55" rx="4" ry="2.2" fill="#D9534F" opacity={blushOpacity} />

        {/* Hair / Turban */}
        {hasTurban ? (
          <path d="M28 42 C26 22 40 16 50 16 C60 16 74 22 72 42 Z" fill="#581C87" stroke="#C59B27" strokeWidth="1" />
        ) : (
          <path
            d="M29 46 C28 24 38 18 50 18 C62 18 72 24 71 46 C66 34 59 31 50 31 C41 31 34 34 29 46 Z"
            fill={npc.hairColor}
          />
        )}

        {/* Eyes & Eyebrows */}
        <circle cx="42" cy="49" r="2.4" fill={npc.eyeColor} />
        <circle cx="58" cy="49" r="2.4" fill={npc.eyeColor} />
        {mood === 'angry' ? (
          <g stroke="#2B2118" strokeWidth="1.8" strokeLinecap="round">
            <line x1="37" y1="42" x2="46" y2="45" />
            <line x1="63" y1="42" x2="54" y2="45" />
          </g>
        ) : (
          <g stroke="#3A2D22" strokeWidth="1.4" strokeLinecap="round">
            <path d="M37 44 Q42 42 46 44" fill="none" />
            <path d="M54 44 Q58 42 63 44" fill="none" />
          </g>
        )}

        {/* Glasses */}
        {hasGlasses && (
          <g fill="none" stroke="#C59B27" strokeWidth="1.2">
            <circle cx="42" cy="49" r="5.5" />
            <circle cx="58" cy="49" r="5.5" />
            <line x1="47.5" y1="49" x2="52.5" y2="49" />
          </g>
        )}

        {/* Beard */}
        {hasBeard && (
          <path d="M33 56 C33 76 42 86 50 86 C58 86 67 76 67 56 C61 62 39 62 33 56 Z" fill={npc.hairColor} opacity="0.92" />
        )}

        {/* Mouth */}
        <path d={mouthPath} fill="none" stroke="#5A392E" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    </div>
  );
};
