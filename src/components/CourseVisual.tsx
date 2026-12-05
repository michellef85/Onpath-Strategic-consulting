import React, { useState } from 'react';
import { Layers } from 'lucide-react';
import { CourseTrack } from '../data/catalogData';

interface CourseVisualProps {
  track: CourseTrack;
  className?: string;
}

export const CourseVisual: React.FC<CourseVisualProps> = ({
  track,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (track.visualType === 'cvm-orbital' || !track.imageUrl || imgFailed) {
    return (
      <div
        className={`relative w-full aspect-[4/3] overflow-hidden bg-[#EAECE6] flex items-center justify-center ${className}`}
      >
        <svg
          viewBox="0 0 400 300"
          className="w-full h-full"
          role="img"
          aria-label={`${track.code} ${track.title} architectural diagram`}
        >
          <defs>
            <linearGradient id="cvmStone" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#EFF1EC" />
              <stop offset="100%" stopColor="#E1E4DC" />
            </linearGradient>
            <linearGradient id="cvmRing" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0E5A4A" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#1E3A34" stopOpacity="0.95" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#cvmStone)" />
          {/* Subtle architectural blueprint grid */}
          <g stroke="#C9CEC3" strokeWidth="0.75" opacity="0.65">
            <line x1="0" y1="75" x2="400" y2="75" />
            <line x1="0" y1="150" x2="400" y2="150" />
            <line x1="0" y1="225" x2="400" y2="225" />
            <line x1="100" y1="0" x2="100" y2="300" />
            <line x1="200" y1="0" x2="200" y2="300" />
            <line x1="300" y1="0" x2="300" y2="300" />
          </g>
          {/* Retention & Lifecycle Concentric Orbitals */}
          <circle
            cx="200"
            cy="150"
            r="96"
            fill="none"
            stroke="#8B968E"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <circle
            cx="200"
            cy="150"
            r="68"
            fill="none"
            stroke="url(#cvmRing)"
            strokeWidth="2.2"
          />
          <circle
            cx="200"
            cy="150"
            r="38"
            fill="#0E5A4A"
            fillOpacity="0.1"
            stroke="#0E5A4A"
            strokeWidth="1.5"
          />
          {/* Day 1 -> Day 30 -> Day 90 -> QBR Expansion Nodes */}
          <g>
            <circle cx="200" cy="82" r="7" fill="#0E5A4A" />
            <circle cx="268" cy="150" r="7" fill="#121716" />
            <circle cx="200" cy="218" r="7" fill="#0E5A4A" />
            <circle cx="132" cy="150" r="7" fill="#121716" />
          </g>
          {/* Minimalist labels inside architectural diagram */}
          <g
            fontFamily="JetBrains Mono, monospace"
            fontSize="9"
            fill="#37403D"
            textAnchor="middle"
          >
            <text x="200" y="64">
              DAY 01 · ONBOARD
            </text>
            <text x="308" y="153">
              DAY 30 · VALUE
            </text>
            <text x="200" y="242">
              DAY 90 · QBR
            </text>
            <text x="92" y="153">
              RENEW + LTV
            </text>
          </g>
          <text
            x="200"
            y="154"
            fontFamily="JetBrains Mono, monospace"
            fontSize="11"
            fontWeight="600"
            fill="#0E5A4A"
            textAnchor="middle"
          >
            {track.code}
          </text>
        </svg>
        {imgFailed && (
          <div className="sr-only">
            <Layers className="w-5 h-5" />
            {track.title}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative w-full aspect-[4/3] overflow-hidden bg-[#EAECE6] ${className}`}
    >
      <img
        src={track.imageUrl}
        alt={`${track.code} — ${track.title}`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
      />
    </div>
  );
};
