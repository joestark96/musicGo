import React, { useState, useEffect, useMemo, useRef } from 'react';
import { sound } from '../services/sound';

interface PianoKeyboardProps {
  startOctave?: number; // default 4
  octavesCount?: number; // default 2
  activeNotes?: string[];
  targetNote?: string;
  highlightTarget?: boolean; // default false
  selectedNote?: string | null;
  wrongNote?: string | null;
  correctNote?: string | null;
  showLabels?: boolean | 'all' | 'c-only' | 'none'; // default 'all'
  onNotePress?: (note: string) => void;
  notation?: 'solfege' | 'scientific';
  compact?: boolean;
  enableKeyboard?: boolean; // default true
  className?: string;
}

const SOLFEGE_MAP: Record<string, string> = {
  'C': 'Do',
  'C#': 'Do♯',
  'D': 'Re',
  'D#': 'Re♯',
  'E': 'Mi',
  'F': 'Fa',
  'F#': 'Fa♯',
  'G': 'Sol',
  'G#': 'Sol♯',
  'A': 'La',
  'A#': 'La♯',
  'B': 'Si'
};

interface KeyDef {
  note: string;       // e.g. "C4"
  basePitch: string;  // e.g. "C"
  isBlack: boolean;
  leftOffsetPercent?: number;
}

export const PianoKeyboard: React.FC<PianoKeyboardProps> = ({
  startOctave = 4,
  octavesCount = 2,
  activeNotes = [],
  targetNote,
  highlightTarget = false,
  selectedNote = null,
  wrongNote = null,
  correctNote = null,
  showLabels = 'all',
  onNotePress,
  notation = 'solfege',
  compact = false,
  enableKeyboard = true,
  className = ''
}) => {
  const [pressedNotes, setPressedNotes] = useState<string[]>([]);
  const onNotePressRef = useRef(onNotePress);

  useEffect(() => {
    onNotePressRef.current = onNotePress;
  }, [onNotePress]);

  // Generate keys across requested octaves
  const whiteKeys: KeyDef[] = [];
  const blackKeys: KeyDef[] = [];

  const whiteNoteNames = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const blackNoteConfig: Record<string, number> = {
    'C#': 1, // between C & D
    'D#': 2, // between D & E
    'F#': 4, // between F & G
    'G#': 5, // between G & A
    'A#': 6  // between A & B
  };

  let totalWhiteKeys = 0;
  for (let oct = startOctave; oct < startOctave + octavesCount; oct++) {
    whiteNoteNames.forEach((name) => {
      whiteKeys.push({
        note: `${name}${oct}`,
        basePitch: name,
        isBlack: false
      });
      totalWhiteKeys++;
    });
  }
  // Add ending high C (e.g. C6 if octavesCount=2 starting at 4)
  const topC = `C${startOctave + octavesCount}`;
  whiteKeys.push({
    note: topC,
    basePitch: 'C',
    isBlack: false
  });
  totalWhiteKeys++;

  // Calculate black keys positions based on white key indexes
  for (let oct = startOctave; oct < startOctave + octavesCount; oct++) {
    Object.entries(blackNoteConfig).forEach(([bName, pos]) => {
      const whitePosition = (oct - startOctave) * 7 + pos;
      blackKeys.push({
        note: `${bName}${oct}`,
        basePitch: bName,
        isBlack: true,
        leftOffsetPercent: ((whitePosition - 0.35) / totalWhiteKeys) * 100
      });
    });
  }

  // Desktop physical keyboard mapping (uses e.code for US & ES/LATAM layout compatibility)
  const { codeToNote, noteToKeycap } = useMemo(() => {
    const map: Record<string, string> = {
      KeyA: `C${startOctave}`,
      KeyW: `C#${startOctave}`,
      KeyS: `D${startOctave}`,
      KeyE: `D#${startOctave}`,
      KeyD: `E${startOctave}`,
      KeyF: `F${startOctave}`,
      KeyT: `F#${startOctave}`,
      KeyG: `G${startOctave}`,
      KeyY: `G#${startOctave}`,
      KeyH: `A${startOctave}`,
      KeyU: `A#${startOctave}`,
      KeyJ: `B${startOctave}`,
      KeyK: `C${startOctave + 1}`,
    };

    const keycaps: Record<string, string> = {
      [`C${startOctave}`]: 'A',
      [`C#${startOctave}`]: 'W',
      [`D${startOctave}`]: 'S',
      [`D#${startOctave}`]: 'E',
      [`E${startOctave}`]: 'D',
      [`F${startOctave}`]: 'F',
      [`F#${startOctave}`]: 'T',
      [`G${startOctave}`]: 'G',
      [`G#${startOctave}`]: 'Y',
      [`A${startOctave}`]: 'H',
      [`A#${startOctave}`]: 'U',
      [`B${startOctave}`]: 'J',
      [`C${startOctave + 1}`]: 'K',
    };

    if (octavesCount >= 2) {
      map.KeyO = `C#${startOctave + 1}`;
      map.KeyL = `D${startOctave + 1}`;
      map.KeyP = `D#${startOctave + 1}`;
      map.Semicolon = `E${startOctave + 1}`;
      map.Quote = `F${startOctave + 1}`;

      keycaps[`C#${startOctave + 1}`] = 'O';
      keycaps[`D${startOctave + 1}`] = 'L';
      keycaps[`D#${startOctave + 1}`] = 'P';
      keycaps[`E${startOctave + 1}`] = 'Ñ';
      keycaps[`F${startOctave + 1}`] = '´';
    }

    return { codeToNote: map, noteToKeycap: keycaps };
  }, [startOctave, octavesCount]);

  useEffect(() => {
    if (!enableKeyboard) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)) {
        return;
      }

      const note = codeToNote[e.code];
      if (!note) return;

      e.preventDefault();
      sound.playNote(note);
      setPressedNotes(prev => (prev.includes(note) ? prev : [...prev, note]));
      if (onNotePressRef.current) {
        onNotePressRef.current(note);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const note = codeToNote[e.code];
      if (!note) return;
      setPressedNotes(prev => prev.filter(n => n !== note));
    };

    const handleBlur = () => {
      setPressedNotes([]);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [enableKeyboard, codeToNote]);

  const handlePointerPress = (note: string) => {
    setPressedNotes(prev => (prev.includes(note) ? prev : [...prev, note]));
    sound.playNote(note);
    if (onNotePress) {
      onNotePress(note);
    }
    setTimeout(() => {
      setPressedNotes(prev => prev.filter(n => n !== note));
    }, 250);
  };

  const getLabel = (note: string) => {
    const pitch = note.replace(/\d+/, '');
    if (notation === 'solfege') {
      return SOLFEGE_MAP[pitch] || pitch;
    }
    return pitch;
  };

  const shouldShowLabel = (k: KeyDef) => {
    if (showLabels === false || showLabels === 'none') return false;
    if (showLabels === 'c-only') {
      return k.basePitch === 'C';
    }
    return true;
  };

  return (
    <div className={`w-full max-w-2xl mx-auto select-none ${className}`}>
      <div
        className={`relative flex justify-center bg-slate-900 p-2 sm:p-3 rounded-2xl shadow-xl border-2 border-slate-700 ${
          compact ? 'h-36' : 'h-48'
        }`}
      >
        {/* White Keys Row */}
        <div className="flex w-full h-full relative">
          {whiteKeys.map((k) => {
            const isWrong = wrongNote === k.note;
            const isCorrect = correctNote === k.note;
            const isSelected = selectedNote === k.note;
            const isTarget = highlightTarget && targetNote === k.note;
            const isPlaying = pressedNotes.includes(k.note) || activeNotes.includes(k.note);
            const showKeyLabel = shouldShowLabel(k);
            const keycap = enableKeyboard ? noteToKeycap[k.note] : undefined;

            return (
              <button
                key={k.note}
                type="button"
                onMouseDown={() => handlePointerPress(k.note)}
                onTouchStart={(e) => {
                  e.preventDefault();
                  handlePointerPress(k.note);
                }}
                className={`flex-1 flex flex-col justify-end items-center pb-2 border-r border-slate-300 rounded-b-md transition-all duration-75 relative select-none ${
                  isWrong
                    ? 'bg-duo-red text-white ring-2 ring-duo-red-dark z-[5]'
                    : isCorrect
                    ? 'bg-duo-green text-white ring-2 ring-duo-green-dark z-[5]'
                    : isSelected
                    ? 'bg-sky-200 ring-2 ring-duo-blue z-[5]'
                    : isPlaying
                    ? 'bg-duo-green-light shadow-inner transform translate-y-1'
                    : isTarget
                    ? 'bg-amber-100 ring-2 ring-amber-400'
                    : 'bg-white hover:bg-slate-50 active:bg-slate-200'
                }`}
              >
                {keycap && (
                  <span className="hidden md:inline-block mb-auto mt-2 px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-[9px] font-black text-slate-400 pointer-events-none">
                    {keycap}
                  </span>
                )}
                {showKeyLabel && (
                  <>
                    <span
                      className={`text-[10px] sm:text-xs font-bold pointer-events-none transition-colors ${
                        isWrong || isCorrect
                          ? 'text-white'
                          : isSelected
                          ? 'text-duo-blue-dark'
                          : isPlaying
                          ? 'text-duo-green-dark'
                          : 'text-slate-600'
                      }`}
                    >
                      {getLabel(k.note)}
                    </span>
                    <span
                      className={`text-[8px] sm:text-[9px] font-semibold pointer-events-none ${
                        isWrong || isCorrect ? 'text-white/90' : 'text-slate-400'
                      }`}
                    >
                      {k.note}
                    </span>
                  </>
                )}
                {!showKeyLabel && k.basePitch === 'C' && (
                  <span
                    className={`w-1.5 h-1.5 rounded-full pointer-events-none mb-1 ${
                      isWrong || isCorrect ? 'bg-white' : 'bg-slate-300'
                    }`}
                  ></span>
                )}
              </button>
            );
          })}
        </div>

        {/* Black Keys Layer */}
        {blackKeys.map((k) => {
          const isWrong = wrongNote === k.note;
          const isCorrect = correctNote === k.note;
          const isSelected = selectedNote === k.note;
          const isTarget = highlightTarget && targetNote === k.note;
          const isPlaying = pressedNotes.includes(k.note) || activeNotes.includes(k.note);
          const showKeyLabel = shouldShowLabel(k);
          const keycap = enableKeyboard ? noteToKeycap[k.note] : undefined;
          const widthPercent = (1 / totalWhiteKeys) * 65;

          return (
            <button
              key={k.note}
              type="button"
              style={{
                left: `${k.leftOffsetPercent}%`,
                width: `${widthPercent}%`,
                height: compact ? '62%' : '60%'
              }}
              onMouseDown={() => handlePointerPress(k.note)}
              onTouchStart={(e) => {
                e.preventDefault();
                handlePointerPress(k.note);
              }}
              className={`absolute top-2 sm:top-3 rounded-b-md z-10 flex flex-col justify-end items-center pb-1 shadow-md transition-all duration-75 select-none ${
                isWrong
                  ? 'bg-duo-red text-white border-x border-b border-duo-red-dark'
                  : isCorrect
                  ? 'bg-duo-green text-white border-x border-b border-duo-green-dark'
                  : isSelected
                  ? 'bg-duo-blue text-white border-x border-b border-duo-blue-dark'
                  : isPlaying
                  ? 'bg-duo-green text-white transform translate-y-1'
                  : isTarget
                  ? 'bg-amber-500 text-white'
                  : 'bg-slate-800 hover:bg-slate-700 active:bg-slate-900 border-x border-b border-black'
              }`}
            >
              {keycap && (
                <span className="hidden md:inline-block mb-auto mt-1 text-[8px] font-black text-slate-400 pointer-events-none">
                  {keycap}
                </span>
              )}
              {showKeyLabel && (
                <span className="text-[7px] sm:text-[9px] font-bold text-white pointer-events-none">
                  {getLabel(k.note)}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Desktop Keyboard Shortcut Hint */}
      {enableKeyboard && (
        <div className="hidden md:flex items-center justify-center mt-2 text-[11px] font-semibold text-slate-400 space-x-2">
          <span>⌨️ Teclado PC:</span>
          <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300 font-bold">
            A S D F G H J K L Ñ
          </span>
          <span>(blancas)</span>
          <span>•</span>
          <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300 font-bold">
            W E T Y U O P
          </span>
          <span>(negras)</span>
        </div>
      )}
    </div>
  );
};
