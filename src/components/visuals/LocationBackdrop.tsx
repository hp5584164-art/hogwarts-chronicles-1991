import React, { useState } from 'react';
import { LOCATIONS } from '../../data/locations';
import type { HogwartsHouse, TimeOfDay } from '../../types/game';

interface LocationBackdropProps {
  locationId: string;
  timeOfDay: TimeOfDay;
  house: HogwartsHouse | null;
  className?: string;
}

function SvgSceneFallback({
  sceneKey,
  timeOfDay,
  house,
}: {
  sceneKey: string;
  timeOfDay: TimeOfDay;
  house: HogwartsHouse | null;
}) {
  const isNight = timeOfDay === 'night' || timeOfDay === 'evening';
  const skyTop = isNight ? '#0A0D18' : '#1A2336';
  const skyBottom = isNight ? '#17131C' : '#2C2623';

  const houseColors: Record<string, string> = {
    gryffindor: '#7F1D1D',
    slytherin: '#14532D',
    ravenclaw: '#1E3A8A',
    hufflepuff: '#854D0E',
  };
  const accent = (house && houseColors[house]) || '#5C4326';

  return (
    <svg
      viewBox="0 0 1200 675"
      className="h-full w-full object-cover"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="100%" stopColor={skyBottom} />
        </linearGradient>
        <radialGradient id="candleGlow" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#E0BA53" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#0B0A09" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="1200" height="675" fill="url(#skyGrad)" />
      <rect width="1200" height="675" fill="url(#candleGlow)" />

      {/* Subtle stars */}
      {isNight && (
        <g fill="#EAE0D0" opacity="0.55">
          <circle cx="140" cy="90" r="1.5" />
          <circle cx="290" cy="60" r="1.2" />
          <circle cx="480" cy="110" r="1.8" />
          <circle cx="710" cy="70" r="1.3" />
          <circle cx="910" cy="95" r="1.6" />
          <circle cx="1060" cy="55" r="1.4" />
        </g>
      )}

      {sceneKey === 'common_room' && (
        <g>
          <rect x="0" y="0" width="1200" height="675" fill="#120F0D" />
          <rect x="80" y="60" width="1040" height="555" rx="8" fill={accent} fillOpacity="0.22" stroke="#C59B27" strokeOpacity="0.25" />
          {/* Gothic fireplace */}
          <path d="M460 615 L460 340 Q600 240 740 340 L740 615 Z" fill="#1C1814" stroke="#C59B27" strokeOpacity="0.35" strokeWidth="2" />
          <ellipse cx="600" cy="520" rx="85" ry="60" fill="#D97706" fillOpacity="0.45" />
          <ellipse cx="600" cy="535" rx="50" ry="38" fill="#FBBF24" fillOpacity="0.65" />
          {/* Arched windows */}
          <path d="M180 420 L180 180 Q240 120 300 180 L300 420 Z" fill="#0E1726" stroke="#C59B27" strokeOpacity="0.3" />
          <path d="M900 420 L900 180 Q960 120 1020 180 L1020 420 Z" fill="#0E1726" stroke="#C59B27" strokeOpacity="0.3" />
        </g>
      )}

      {(sceneKey === 'classroom' || sceneKey === 'corridor' || sceneKey === 'room_requirement') && (
        <g>
          {/* Gothic stone arches */}
          <path d="M120 675 L120 200 Q300 70 480 200 L480 675" fill="none" stroke="#C59B27" strokeOpacity="0.22" strokeWidth="3" />
          <path d="M420 675 L420 200 Q600 70 780 200 L780 675" fill="none" stroke="#C59B27" strokeOpacity="0.28" strokeWidth="3" />
          <path d="M720 675 L720 200 Q900 70 1080 200 L1080 675" fill="none" stroke="#C59B27" strokeOpacity="0.22" strokeWidth="3" />
          {/* Hanging brass lanterns */}
          <line x1="300" y1="0" x2="300" y2="210" stroke="#C59B27" strokeOpacity="0.4" />
          <circle cx="300" cy="222" r="14" fill="#F59E0B" fillOpacity="0.7" />
          <line x1="900" y1="0" x2="900" y2="210" stroke="#C59B27" strokeOpacity="0.4" />
          <circle cx="900" cy="222" r="14" fill="#F59E0B" fillOpacity="0.7" />
          <rect x="280" y="470" width="640" height="24" rx="3" fill="#2A2118" stroke="#C59B27" strokeOpacity="0.2" />
        </g>
      )}

      {(sceneKey === 'black_lake' || sceneKey === 'castle' || sceneKey === 'forest') && (
        <g>
          {/* Distant castle silhouette */}
          <path
            d="M0 460 L180 420 L240 310 L270 350 L310 240 L345 340 L410 320 L430 430 L760 440 L840 350 L870 280 L910 360 L1020 400 L1200 450 L1200 675 L0 675 Z"
            fill="#0D0C0E"
          />
          {/* Water reflection */}
          <rect x="0" y="465" width="1200" height="210" fill="#0B131E" fillOpacity="0.82" />
          <g fill="#E0BA53" opacity="0.65">
            <rect x="305" y="290" width="8" height="16" />
            <rect x="242" y="348" width="6" height="14" />
            <rect x="868" y="315" width="7" height="14" />
          </g>
        </g>
      )}

      {(sceneKey === 'greenhouse' || sceneKey === 'quidditch' || sceneKey === 'home' || sceneKey === 'hogsmeade') && (
        <g>
          <path d="M150 675 L150 260 Q600 60 1050 260 L1050 675" fill="none" stroke="#C59B27" strokeOpacity="0.26" strokeWidth="2.5" />
          <line x1="600" y1="158" x2="600" y2="675" stroke="#C59B27" strokeOpacity="0.14" />
          <ellipse cx="600" cy="480" rx="340" ry="120" fill="#184A3B" fillOpacity="0.22" />
        </g>
      )}
    </svg>
  );
}

export const LocationBackdrop: React.FC<LocationBackdropProps> = ({
  locationId,
  timeOfDay,
  house,
  className = '',
}) => {
  const loc = LOCATIONS[locationId] || LOCATIONS.great_hall;
  const [imgFailed, setImgFailed] = useState(false);

  // Reset error state automatically when location image changes
  React.useEffect(() => {
    setImgFailed(false);
  }, [loc.imageUrl]);

  return (
    <div className={`relative overflow-hidden bg-[#0E0C0A] ${className}`}>
      {loc.imageUrl && !imgFailed ? (
        <img
          src={loc.imageUrl}
          alt={loc.name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-700"
        />
      ) : (
        <SvgSceneFallback sceneKey={loc.svgSceneKey} timeOfDay={timeOfDay} house={house} />
      )}
      {/* Measured contrast scrim for crisp readable text */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0A09] via-[#0B0A09]/45 to-[#0B0A09]/35"
        aria-hidden="true"
      />
    </div>
  );
};
