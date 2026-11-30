import React, { useState, useRef, useEffect } from 'react';
import { Play, Square, Volume2, Music, Sparkles } from 'lucide-react';
import { sound } from '../services/sound';
import { StaveVisualizer } from '../components/StaveVisualizer';

interface KeyInfo {
  major: string;
  majorName: string;
  minor: string;
  minorName: string;
  accidentals: string;
  count: number;
  type: 'none' | 'sharp' | 'flat';
  tonicChord: string[];
  minorChord: string[];
  majorScale: string[];
  minorScale: string[];
  subdominant: string;
  dominant: string;
  minorSubdominant: string;
  minorDominant: string;
}

const KEYS_DATA: KeyInfo[] = [
  {
    major: 'C', majorName: 'Do Mayor', minor: 'Am', minorName: 'La menor',
    accidentals: 'Sin alteraciones (natural)', count: 0, type: 'none',
    tonicChord: ['C4', 'E4', 'G4'], minorChord: ['A3', 'C4', 'E4'],
    majorScale: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'],
    minorScale: ['A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4'],
    subdominant: 'F', dominant: 'G', minorSubdominant: 'Dm', minorDominant: 'Em'
  },
  {
    major: 'G', majorName: 'Sol Mayor', minor: 'Em', minorName: 'Mi menor',
    accidentals: '1 sostenido (F♯)', count: 1, type: 'sharp',
    tonicChord: ['G4', 'B4', 'D5'], minorChord: ['E4', 'G4', 'B4'],
    majorScale: ['G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F#5', 'G5'],
    minorScale: ['E4', 'F#4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5'],
    subdominant: 'C', dominant: 'D', minorSubdominant: 'Am', minorDominant: 'Bm'
  },
  {
    major: 'D', majorName: 'Re Mayor', minor: 'Bm', minorName: 'Si menor',
    accidentals: '2 sostenidos (F♯, C♯)', count: 2, type: 'sharp',
    tonicChord: ['D4', 'F#4', 'A4'], minorChord: ['B3', 'D4', 'F#4'],
    majorScale: ['D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C#5', 'D5'],
    minorScale: ['B3', 'C#4', 'D4', 'E4', 'F#4', 'G4', 'A4', 'B4'],
    subdominant: 'G', dominant: 'A', minorSubdominant: 'Em', minorDominant: 'F#m'
  },
  {
    major: 'A', majorName: 'La Mayor', minor: 'F♯m', minorName: 'Fa♯ menor',
    accidentals: '3 sostenidos (F♯, C♯, G♯)', count: 3, type: 'sharp',
    tonicChord: ['A4', 'C#5', 'E5'], minorChord: ['F#4', 'A4', 'C#5'],
    majorScale: ['A4', 'B4', 'C#5', 'D5', 'E5', 'F#5', 'G#5', 'A5'],
    minorScale: ['F#4', 'G#4', 'A4', 'B4', 'C#5', 'D5', 'E5', 'F#5'],
    subdominant: 'D', dominant: 'E', minorSubdominant: 'Bm', minorDominant: 'C#m'
  },
  {
    major: 'E', majorName: 'Mi Mayor', minor: 'C♯m', minorName: 'Do♯ menor',
    accidentals: '4 sostenidos (F♯, C♯, G♯, D♯)', count: 4, type: 'sharp',
    tonicChord: ['E4', 'G#4', 'B4'], minorChord: ['C#4', 'E4', 'G#4'],
    majorScale: ['E4', 'F#4', 'G#4', 'A4', 'B4', 'C#5', 'D#5', 'E5'],
    minorScale: ['C#4', 'D#4', 'E4', 'F#4', 'G#4', 'A4', 'B4', 'C#5'],
    subdominant: 'A', dominant: 'B', minorSubdominant: 'F#m', minorDominant: 'G#m'
  },
  {
    major: 'B', majorName: 'Si Mayor', minor: 'G♯m', minorName: 'Sol♯ menor',
    accidentals: '5 sostenidos (F♯, C♯, G♯, D♯, A♯)', count: 5, type: 'sharp',
    tonicChord: ['B4', 'D#5', 'F#5'], minorChord: ['G#4', 'B4', 'D#5'],
    majorScale: ['B4', 'C#5', 'D#5', 'E5', 'F#5', 'G#5', 'A#5', 'B5'],
    minorScale: ['G#4', 'A#4', 'B4', 'C#5', 'D#5', 'E5', 'F#5', 'G#5'],
    subdominant: 'E', dominant: 'F♯', minorSubdominant: 'C#m', minorDominant: 'D#m'
  },
  {
    major: 'F♯/G♭', majorName: 'Fa♯ / Sol♭ Mayor', minor: 'D♯m', minorName: 'Re♯ / Mi♭ menor',
    accidentals: '6 sostenidos (o 6 bemoles en G♭)', count: 6, type: 'sharp',
    tonicChord: ['F#4', 'A#4', 'C#5'], minorChord: ['Eb4', 'Gb4', 'Bb4'],
    majorScale: ['F#4', 'G#4', 'A#4', 'B4', 'C#5', 'D#5', 'F5', 'F#5'],
    minorScale: ['Eb4', 'F4', 'Gb4', 'Ab4', 'Bb4', 'B4', 'Db5', 'Eb5'],
    subdominant: 'B', dominant: 'D♭', minorSubdominant: 'G#m', minorDominant: 'Bbm'
  },
  {
    major: 'D♭', majorName: 'Re♭ Mayor', minor: 'B♭m', minorName: 'Si♭ menor',
    accidentals: '5 bemoles (B♭, E♭, A♭, D♭, G♭)', count: 5, type: 'flat',
    tonicChord: ['Db4', 'F4', 'Ab4'], minorChord: ['Bb3', 'Db4', 'F4'],
    majorScale: ['Db4', 'Eb4', 'F4', 'Gb4', 'Ab4', 'Bb4', 'C5', 'Db5'],
    minorScale: ['Bb3', 'C4', 'Db4', 'Eb4', 'F4', 'Gb4', 'Ab4', 'Bb4'],
    subdominant: 'G♭', dominant: 'A♭', minorSubdominant: 'Ebm', minorDominant: 'Fm'
  },
  {
    major: 'A♭', majorName: 'La♭ Mayor', minor: 'Fm', minorName: 'Fa menor',
    accidentals: '4 bemoles (B♭, E♭, A♭, D♭)', count: 4, type: 'flat',
    tonicChord: ['Ab4', 'C5', 'Eb5'], minorChord: ['F4', 'Ab4', 'C5'],
    majorScale: ['Ab4', 'Bb4', 'C5', 'Db5', 'Eb5', 'F5', 'G5', 'Ab5'],
    minorScale: ['F4', 'G4', 'Ab4', 'Bb4', 'C5', 'Db5', 'Eb5', 'F5'],
    subdominant: 'D♭', dominant: 'E♭', minorSubdominant: 'Bbm', minorDominant: 'Cm'
  },
  {
    major: 'E♭', majorName: 'Mi♭ Mayor', minor: 'Cm', minorName: 'Do menor',
    accidentals: '3 bemoles (B♭, E♭, A♭)', count: 3, type: 'flat',
    tonicChord: ['Eb4', 'G4', 'Bb4'], minorChord: ['C4', 'Eb4', 'G4'],
    majorScale: ['Eb4', 'F4', 'G4', 'Ab4', 'Bb4', 'C5', 'D5', 'Eb5'],
    minorScale: ['C4', 'D4', 'Eb4', 'F4', 'G4', 'Ab4', 'Bb4', 'C5'],
    subdominant: 'A♭', dominant: 'B♭', minorSubdominant: 'Fm', minorDominant: 'Gm'
  },
  {
    major: 'B♭', majorName: 'Si♭ Mayor', minor: 'Gm', minorName: 'Sol menor',
    accidentals: '2 bemoles (B♭, E♭)', count: 2, type: 'flat',
    tonicChord: ['Bb4', 'D5', 'F5'], minorChord: ['G4', 'Bb4', 'D5'],
    majorScale: ['Bb4', 'C5', 'D5', 'Eb5', 'F5', 'G5', 'A5', 'Bb5'],
    minorScale: ['G4', 'A4', 'Bb4', 'C5', 'D5', 'Eb5', 'F5', 'G5'],
    subdominant: 'E♭', dominant: 'F', minorSubdominant: 'Cm', minorDominant: 'Dm'
  },
  {
    major: 'F', majorName: 'Fa Mayor', minor: 'Dm', minorName: 'Re menor',
    accidentals: '1 bemol (B♭)', count: 1, type: 'flat',
    tonicChord: ['F4', 'A4', 'C5'], minorChord: ['D4', 'F4', 'A4'],
    majorScale: ['F4', 'G4', 'A4', 'Bb4', 'C5', 'D5', 'E5', 'F5'],
    minorScale: ['D4', 'E4', 'F4', 'G4', 'A4', 'Bb4', 'C5', 'D5'],
    subdominant: 'B♭', dominant: 'C', minorSubdominant: 'Gm', minorDominant: 'Am'
  },
];

export const CircleOfFifthsPage: React.FC = () => {
  const [selectedKeyIdx, setSelectedKeyIdx] = useState(0);
  const [mode, setMode] = useState<'major' | 'minor'>('major');
  const [playingScaleIdx, setPlayingScaleIdx] = useState<number | null>(null);
  const [playingChordSlot, setPlayingChordSlot] = useState<number | null>(null);

  const isPlayingRef = useRef(false);

  useEffect(() => {
    return () => {
      isPlayingRef.current = false;
    };
  }, []);

  const current = KEYS_DATA[selectedKeyIdx];
  const ivIndex = (selectedKeyIdx + 11) % 12; // 1 step counter-clockwise
  const vIndex = (selectedKeyIdx + 1) % 12;   // 1 step clockwise

  const ivKey = KEYS_DATA[ivIndex];
  const vKey = KEYS_DATA[vIndex];

  const stopPlayback = () => {
    isPlayingRef.current = false;
    setPlayingScaleIdx(null);
    setPlayingChordSlot(null);
  };

  const handleSelectKey = (idx: number, targetMode: 'major' | 'minor') => {
    stopPlayback();
    sound.playTap();
    setSelectedKeyIdx(idx);
    setMode(targetMode);
    const key = KEYS_DATA[idx];
    sound.playChord(targetMode === 'major' ? key.tonicChord : key.minorChord);
  };

  const activeScale = mode === 'major' ? current.majorScale : current.minorScale;

  const handlePlayScale = async () => {
    if (playingScaleIdx !== null) {
      stopPlayback();
      return;
    }
    stopPlayback();
    isPlayingRef.current = true;

    for (let i = 0; i < activeScale.length; i++) {
      if (!isPlayingRef.current) break;
      setPlayingScaleIdx(i);
      sound.playNote(activeScale[i], 0.45);
      await new Promise(r => setTimeout(r, 340));
    }

    isPlayingRef.current = false;
    setPlayingScaleIdx(null);
  };

  // Family chords for current key & mode
  const familyChords = mode === 'major'
    ? [
        { degree: 'Grado I (Tónica)', label: current.major, notes: current.tonicChord, color: 'green' },
        { degree: 'Grado IV (Subdom.)', label: ivKey.major, notes: ivKey.tonicChord, color: 'blue' },
        { degree: 'Grado V (Dominante)', label: vKey.major, notes: vKey.tonicChord, color: 'orange' },
        { degree: 'Grado vi (Relativa)', label: current.minor, notes: current.minorChord, color: 'purple' },
      ]
    : [
        { degree: 'Grado i (Tónica)', label: current.minor, notes: current.minorChord, color: 'blue' },
        { degree: 'Grado iv (Subdom.)', label: ivKey.minor, notes: ivKey.minorChord, color: 'green' },
        { degree: 'Grado v (Dominante)', label: vKey.minor, notes: vKey.minorChord, color: 'orange' },
        { degree: 'Grado III (Relativa)', label: current.major, notes: current.tonicChord, color: 'purple' },
      ];

  const handlePlayProgression = async () => {
    if (playingChordSlot !== null) {
      stopPlayback();
      return;
    }
    stopPlayback();
    isPlayingRef.current = true;

    // Pop progression in Major: I - V - vi - IV | Minor: i - iv - v - III
    const order = mode === 'major' ? [0, 2, 3, 1] : [0, 1, 2, 3];
    for (const slot of order) {
      if (!isPlayingRef.current) break;
      setPlayingChordSlot(slot);
      sound.playChord(familyChords[slot].notes, 0.85);
      await new Promise(r => setTimeout(r, 850));
    }

    isPlayingRef.current = false;
    setPlayingChordSlot(null);
  };

  return (
    <div className="pb-28 pt-4 px-4 max-w-xl mx-auto select-none space-y-5">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-black text-slate-800 dark:text-white font-['Fredoka']">
          Círculo de Quintas
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          El mapa astronómico de la armonía, escalas y tonalidades vecinas
        </p>
      </div>

      {/* SVG Interactive Wheel */}
      <div className="bg-white dark:bg-[#1b272c] p-5 rounded-3xl border-2 border-slate-200 dark:border-slate-800 shadow-sm flex flex-col items-center space-y-3">
        {/* Direction Guides */}
        <div className="w-full flex items-center justify-between text-[11px] font-extrabold px-1">
          <span className="text-duo-blue bg-duo-blue/10 px-2.5 py-1 rounded-xl">
            ↺ +1 ♭ (Cuartas)
          </span>
          <span className="text-duo-orange bg-duo-orange/10 px-2.5 py-1 rounded-xl">
            +1 ♯ (Quintas) ↻
          </span>
        </div>

        <svg viewBox="0 0 320 320" className="w-full max-w-[300px]">
          {/* Wheel Background Circles */}
          <circle cx="160" cy="160" r="145" className="fill-slate-100 dark:fill-slate-800/80 stroke-slate-300 dark:stroke-slate-700 stroke-2" />
          <circle cx="160" cy="160" r="95" className="fill-slate-50 dark:fill-slate-900 stroke-slate-200 dark:stroke-slate-700" />
          <circle cx="160" cy="160" r="50" className="fill-white dark:fill-[#1b272c] stroke-slate-200 dark:stroke-slate-700" />

          {/* 12 Key Wedges */}
          {KEYS_DATA.map((k, i) => {
            const angle = (i * 30 - 90) * (Math.PI / 180);
            const xMajor = 160 + 120 * Math.cos(angle);
            const yMajor = 160 + 120 * Math.sin(angle);

            const xMinor = 160 + 72 * Math.cos(angle);
            const yMinor = 160 + 72 * Math.sin(angle);

            const isSelected = selectedKeyIdx === i;
            const isIV = i === ivIndex;
            const isV = i === vIndex;

            const isMajorSelected = isSelected && mode === 'major';
            const isMinorSelected = isSelected && mode === 'minor';

            return (
              <g key={k.major}>
                {/* Outer Major Ring Hit Target */}
                <g
                  onClick={() => handleSelectKey(i, 'major')}
                  className="cursor-pointer group"
                >
                  <circle
                    cx={xMajor}
                    cy={yMajor}
                    r="21"
                    className={
                      isMajorSelected
                        ? 'fill-duo-green/25 stroke-duo-green stroke-2 transition-colors duration-150'
                        : isSelected
                        ? 'fill-duo-green/10 stroke-duo-green/50 stroke-[1.5] transition-colors duration-150'
                        : isIV
                        ? 'fill-duo-blue/15 stroke-duo-blue/60 stroke-[1.5] group-hover:fill-duo-blue/25 transition-colors duration-150'
                        : isV
                        ? 'fill-duo-orange/15 stroke-duo-orange/60 stroke-[1.5] group-hover:fill-duo-orange/25 transition-colors duration-150'
                        : 'fill-transparent group-hover:fill-duo-green/15 transition-colors duration-150'
                    }
                  />
                  <text
                    x={xMajor}
                    y={yMajor + 4}
                    textAnchor="middle"
                    fontSize={k.major.length > 3 ? '10.5' : '14'}
                    fontWeight="bold"
                    className={`pointer-events-none select-none ${
                      isMajorSelected
                        ? 'fill-duo-green-dark dark:fill-duo-green font-black'
                        : isIV
                        ? 'fill-duo-blue font-extrabold'
                        : isV
                        ? 'fill-duo-orange font-extrabold'
                        : 'fill-slate-800 dark:fill-white'
                    }`}
                  >
                    {k.major}
                  </text>
                </g>

                {/* Inner Minor Ring Hit Target */}
                <g
                  onClick={() => handleSelectKey(i, 'minor')}
                  className="cursor-pointer group"
                >
                  <circle
                    cx={xMinor}
                    cy={yMinor}
                    r="15"
                    className={
                      isMinorSelected
                        ? 'fill-duo-blue/25 stroke-duo-blue stroke-2 transition-colors duration-150'
                        : isSelected
                        ? 'fill-duo-blue/10 stroke-duo-blue/40 stroke-1 transition-colors duration-150'
                        : 'fill-transparent group-hover:fill-duo-blue/15 transition-colors duration-150'
                    }
                  />
                  <text
                    x={xMinor}
                    y={yMinor + 4}
                    textAnchor="middle"
                    fontSize="10.5"
                    className={`pointer-events-none select-none ${
                      isMinorSelected
                        ? 'fill-duo-blue font-black'
                        : isSelected
                        ? 'fill-duo-blue font-bold'
                        : 'fill-slate-500 dark:fill-slate-400'
                    }`}
                  >
                    {k.minor}
                  </text>
                </g>
              </g>
            );
          })}

          {/* Center Hub Display */}
          <text x="160" y="148" textAnchor="middle" fontSize="10.5" fontWeight="bold" className="fill-slate-400 uppercase">
            {mode === 'major' ? 'Mayor' : 'Menor'}
          </text>
          <text
            x="160"
            y="172"
            textAnchor="middle"
            fontSize={(mode === 'major' ? current.major : current.minor).length > 3 ? '15' : '20'}
            fontWeight="black"
            className={mode === 'major' ? 'fill-duo-green' : 'fill-duo-blue'}
          >
            {mode === 'major' ? current.major : current.minor}
          </text>
        </svg>

        {/* Wheel Legend */}
        <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] font-bold text-slate-500 dark:text-slate-400">
          <span className="flex items-center space-x-1">
            <span className="w-2.5 h-2.5 rounded-full bg-duo-green inline-block"></span>
            <span>Tónica ({mode === 'major' ? 'I' : 'i'})</span>
          </span>
          <span className="flex items-center space-x-1">
            <span className="w-2.5 h-2.5 rounded-full bg-duo-blue inline-block"></span>
            <span>Subdominante ({mode === 'major' ? 'IV' : 'iv'})</span>
          </span>
          <span className="flex items-center space-x-1">
            <span className="w-2.5 h-2.5 rounded-full bg-duo-orange inline-block"></span>
            <span>Dominante ({mode === 'major' ? 'V' : 'v'})</span>
          </span>
        </div>
      </div>

      {/* Selected Key Details & Interactive Chords */}
      <div className="bg-white dark:bg-[#1b272c] p-5 rounded-3xl border-2 border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Tonalidad Activa
            </span>
            <h3 className="text-xl font-black text-slate-800 dark:text-white font-['Fredoka']">
              {mode === 'major'
                ? `${current.majorName} (${current.major})`
                : `${current.minorName} (${current.minor})`}
            </h3>
          </div>

          {/* Mode Toggle + Listen Tonic */}
          <div className="flex items-center space-x-2">
            <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-black">
              <button
                onClick={() => handleSelectKey(selectedKeyIdx, 'major')}
                className={`px-2.5 py-1 rounded-lg transition-all ${
                  mode === 'major' ? 'bg-duo-green text-white shadow-sm' : 'text-slate-500'
                }`}
              >
                Mayor
              </button>
              <button
                onClick={() => handleSelectKey(selectedKeyIdx, 'minor')}
                className={`px-2.5 py-1 rounded-lg transition-all ${
                  mode === 'minor' ? 'bg-duo-blue text-white shadow-sm' : 'text-slate-500'
                }`}
              >
                Menor
              </button>
            </div>

            <button
              onClick={() => sound.playChord(mode === 'major' ? current.tonicChord : current.minorChord)}
              className="flex items-center space-x-1 px-3 py-2 rounded-xl bg-duo-green hover:bg-duo-green-dark text-white font-bold text-xs shadow-duo-btn-sm active:translate-y-0.5"
              title="Escuchar acorde tónico"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Armadura details */}
        <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 flex items-center justify-between text-xs">
          <span className="font-bold text-slate-500 dark:text-slate-400">Armadura:</span>
          <span className="font-extrabold text-slate-800 dark:text-white">{current.accidentals}</span>
        </div>

        {/* Interactive Family Chords: I, IV, V, vi */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Acordes Vecinos (Toca para escuchar)
            </span>

            <button
              onClick={handlePlayProgression}
              className={`flex items-center space-x-1.5 px-3 py-1 rounded-xl text-xs font-black transition-all ${
                playingChordSlot !== null
                  ? 'bg-duo-red text-white'
                  : 'bg-duo-purple/15 text-duo-purple-dark dark:text-duo-purple hover:bg-duo-purple/25'
              }`}
            >
              {playingChordSlot !== null ? (
                <>
                  <Square className="w-3 h-3 fill-current" />
                  <span>Detener</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Progresión {mode === 'major' ? 'I-V-vi-IV' : 'i-iv-v-III'}</span>
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {familyChords.map((ch, idx) => {
              const isPlaying = playingChordSlot === idx;
              const colorClasses =
                ch.color === 'green'
                  ? 'bg-duo-green/10 border-duo-green/30 text-duo-green-dark dark:text-duo-green hover:border-duo-green'
                  : ch.color === 'blue'
                  ? 'bg-duo-blue/10 border-duo-blue/30 text-duo-blue-dark dark:text-duo-blue hover:border-duo-blue'
                  : ch.color === 'orange'
                  ? 'bg-duo-orange/10 border-duo-orange/30 text-duo-orange-dark dark:text-duo-orange hover:border-duo-orange'
                  : 'bg-duo-purple/10 border-duo-purple/30 text-duo-purple-dark dark:text-duo-purple hover:border-duo-purple';

              return (
                <button
                  key={ch.degree}
                  type="button"
                  onClick={() => {
                    stopPlayback();
                    sound.playChord(ch.notes);
                  }}
                  className={`p-2.5 rounded-2xl border-2 text-center transition-all active:scale-95 ${colorClasses} ${
                    isPlaying ? 'ring-2 ring-duo-green scale-105 shadow-md' : ''
                  }`}
                >
                  <span className="text-[10px] font-bold uppercase block opacity-90">
                    {ch.degree}
                  </span>
                  <span className="text-base font-black text-slate-800 dark:text-white flex items-center justify-center space-x-1 mt-0.5">
                    <span>{ch.label}</span>
                    <Volume2 className="w-3 h-3 opacity-60" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Scale Notes & Live Pentagram */}
      <div className="bg-white dark:bg-[#1b272c] p-5 rounded-3xl border-2 border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Music className="w-4 h-4 text-duo-green" />
            <h3 className="font-extrabold text-sm text-slate-700 dark:text-slate-200 uppercase tracking-wider">
              Escala en el Pentagrama
            </h3>
          </div>

          <button
            onClick={handlePlayScale}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-black transition-all shadow-sm ${
              playingScaleIdx !== null
                ? 'bg-duo-red text-white'
                : 'bg-duo-green hover:bg-duo-green-dark text-white'
            }`}
          >
            {playingScaleIdx !== null ? (
              <>
                <Square className="w-3.5 h-3.5 fill-white" />
                <span>Detener</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>Escuchar Escala</span>
              </>
            )}
          </button>
        </div>

        <StaveVisualizer
          clef="treble"
          timeSignature="none"
          notes={activeScale.map(n => ({ note: n, duration: '4' }))}
          height={155}
          interactive={true}
          showNoteNames={true}
          activeNoteIndex={playingScaleIdx}
        />

        <p className="text-[11px] text-slate-400 text-center font-semibold">
          Toca cualquier nota del pentagrama para escucharla individualmente
        </p>
      </div>
    </div>
  );
};
