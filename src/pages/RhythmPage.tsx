import React, { useState, useEffect, useRef } from 'react';
import { Play, Square, Drum, Plus, Minus, Hand, Trophy, RotateCcw } from 'lucide-react';
import { sound } from '../services/sound';

interface RhythmPattern {
  id: string;
  name: string;
  subtitle: string;
  beatsCount: number;
  expectedBeats: number[]; // beat offsets in [0, beatsCount)
  displayTokens: { symbol: string; label: string; beatOffset: number | null }[];
}

const RHYTHM_PATTERNS: RhythmPattern[] = [
  {
    id: 'basic_quarters',
    name: 'Pulso Básico (4 Negras)',
    subtitle: 'Sigue el pulso constante en 4/4',
    beatsCount: 4,
    expectedBeats: [0, 1, 2, 3],
    displayTokens: [
      { symbol: '𝅘𝅥', label: '1', beatOffset: 0 },
      { symbol: '𝅘𝅥', label: '2', beatOffset: 1 },
      { symbol: '𝅘𝅥', label: '3', beatOffset: 2 },
      { symbol: '𝅘𝅥', label: '4', beatOffset: 3 },
    ]
  },
  {
    id: 'half_quarters',
    name: 'Blanca y Negras',
    subtitle: 'Deja pasar el tiempo 2 y toca en 1, 3 y 4',
    beatsCount: 4,
    expectedBeats: [0, 2, 3],
    displayTokens: [
      { symbol: '𝅗𝅥', label: '1-2', beatOffset: 0 },
      { symbol: '𝅘𝅥', label: '3', beatOffset: 2 },
      { symbol: '𝅘𝅥', label: '4', beatOffset: 3 },
    ]
  },
  {
    id: 'pop_eighths',
    name: 'Corcheas Pop',
    subtitle: 'Subdivisión rápida "ti-ti" en el tiempo 2',
    beatsCount: 4,
    expectedBeats: [0, 1, 1.5, 2, 3],
    displayTokens: [
      { symbol: '𝅘𝅥', label: '1', beatOffset: 0 },
      { symbol: '𝅘𝅥𝅮', label: '2', beatOffset: 1 },
      { symbol: '𝅘𝅥𝅮', label: 'y', beatOffset: 1.5 },
      { symbol: '𝅘𝅥', label: '3', beatOffset: 2 },
      { symbol: '𝅘𝅥', label: '4', beatOffset: 3 },
    ]
  },
  {
    id: 'rest_sync',
    name: 'Silencio y Contratiempo',
    subtitle: 'Respeta el silencio en el tiempo 2',
    beatsCount: 4,
    expectedBeats: [0, 2, 2.5, 3],
    displayTokens: [
      { symbol: '𝅘𝅥', label: '1', beatOffset: 0 },
      { symbol: '𝄽', label: 'Pausa', beatOffset: null },
      { symbol: '𝅘𝅥𝅮', label: '3', beatOffset: 2 },
      { symbol: '𝅘𝅥𝅮', label: 'y', beatOffset: 2.5 },
      { symbol: '𝅘𝅥', label: '4', beatOffset: 3 },
    ]
  },
  {
    id: 'waltz_3_4',
    name: 'Vals Clásico (3/4)',
    subtitle: 'Compás ternario: 1 - 2 - 3',
    beatsCount: 3,
    expectedBeats: [0, 1, 2],
    displayTokens: [
      { symbol: '𝅘𝅥', label: '1', beatOffset: 0 },
      { symbol: '𝅘𝅥', label: '2', beatOffset: 1 },
      { symbol: '𝅘𝅥', label: '3', beatOffset: 2 },
    ]
  }
];

export const RhythmPage: React.FC = () => {
  const [tab, setTab] = useState<'metronome' | 'trainer'>('metronome');

  // Metronome state
  const [bpm, setBpm] = useState<number>(100);
  const [timeSig, setTimeSig] = useState<'4/4' | '3/4' | '2/4' | '6/8'>('4/4');
  const [isMetronomeRunning, setIsMetronomeRunning] = useState(false);
  const [currentBeat, setCurrentBeat] = useState<number>(-1);
  const tapTimesRef = useRef<number[]>([]);

  // Rhythm trainer state
  const [patternIdx, setPatternIdx] = useState(0);
  const [trainerBpm, setTrainerBpm] = useState(85);
  const [trainerPhase, setTrainerPhase] = useState<'idle' | 'countin' | 'playing' | 'result'>('idle');
  const [countInBeat, setCountInBeat] = useState<number>(0);
  const [activeBeatPos, setActiveBeatPos] = useState<number>(-1);
  const [tapFeedback, setTapFeedback] = useState<'perfect' | 'good' | 'miss' | null>(null);
  const [matchedIndices, setMatchedIndices] = useState<number[]>([]);
  const [scoreResult, setScoreResult] = useState<{ hits: number; total: number; perfects: number; accuracy: number } | null>(null);

  const patternStartTimeRef = useRef<number>(0);
  const matchedSetRef = useRef<Set<number>>(new Set());
  const perfectCountRef = useRef<number>(0);
  const extraMissesRef = useRef<number>(0);
  const trainerTimersRef = useRef<number[]>([]);

  const beatsPerMeasure = timeSig === '3/4' ? 3 : timeSig === '2/4' ? 2 : timeSig === '6/8' ? 6 : 4;

  // Metronome timer
  useEffect(() => {
    if (!isMetronomeRunning) {
      setCurrentBeat(-1);
      return;
    }

    let beat = 0;
    const tick = () => {
      const isAccent = beat === 0;
      sound.playMetronomeClick(isAccent);
      setCurrentBeat(beat);
      beat = (beat + 1) % beatsPerMeasure;
    };

    tick();
    const intervalMs = timeSig === '6/8' ? (60 / bpm / 2) * 1000 : (60 / bpm) * 1000;
    const id = window.setInterval(tick, intervalMs);

    return () => window.clearInterval(id);
  }, [isMetronomeRunning, bpm, beatsPerMeasure, timeSig]);

  // Cleanup trainer timers on unmount
  const clearTrainerTimers = () => {
    trainerTimersRef.current.forEach((id) => window.clearTimeout(id));
    trainerTimersRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearTrainerTimers();
    };
  }, []);

  const handleTapTempo = () => {
    const now = performance.now();
    const recent = tapTimesRef.current.filter((t) => now - t < 2500);
    recent.push(now);
    tapTimesRef.current = recent;
    sound.playTap();

    if (recent.length >= 2) {
      const intervals: number[] = [];
      for (let i = 1; i < recent.length; i++) {
        intervals.push(recent[i] - recent[i - 1]);
      }
      const avgMs = intervals.reduce((a, b) => a + b, 0) / intervals.length;
      const calcBpm = Math.round(60000 / avgMs);
      setBpm(Math.max(40, Math.min(220, calcBpm)));
    }
  };

  const activePattern = RHYTHM_PATTERNS[patternIdx];

  const startTrainerRound = () => {
    setIsMetronomeRunning(false);
    clearTrainerTimers();
    matchedSetRef.current = new Set();
    perfectCountRef.current = 0;
    extraMissesRef.current = 0;
    setMatchedIndices([]);
    setTapFeedback(null);
    setScoreResult(null);
    setTrainerPhase('countin');

    const beatMs = (60 / trainerBpm) * 1000;
    const countBeats = activePattern.beatsCount;

    // Count-in clicks
    for (let i = 0; i < countBeats; i++) {
      const tId = window.setTimeout(() => {
        sound.playMetronomeClick(i === 0);
        setCountInBeat(i + 1);
      }, i * beatMs);
      trainerTimersRef.current.push(tId);
    }

    // Start playing phase
    const startOffset = countBeats * beatMs;
    const startId = window.setTimeout(() => {
      patternStartTimeRef.current = performance.now();
      setTrainerPhase('playing');
      setCountInBeat(0);

      // Metronome guide clicks during pattern
      for (let b = 0; b < activePattern.beatsCount; b++) {
        const bId = window.setTimeout(() => {
          sound.playMetronomeClick(b === 0);
          setActiveBeatPos(b);
        }, b * beatMs);
        trainerTimersRef.current.push(bId);
      }

      // Highlight sub-beat 1.5 / 2.5 visually
      activePattern.expectedBeats.forEach((eb) => {
        if (!Number.isInteger(eb)) {
          const subId = window.setTimeout(() => {
            setActiveBeatPos(eb);
          }, eb * beatMs);
          trainerTimersRef.current.push(subId);
        }
      });

      // End of round evaluation
      const endId = window.setTimeout(() => {
        setActiveBeatPos(-1);
        setTrainerPhase('result');
        const hits = matchedSetRef.current.size;
        const total = activePattern.expectedBeats.length;
        const perfects = perfectCountRef.current;
        const rawAcc = Math.round((hits / Math.max(1, total + extraMissesRef.current)) * 100);
        setScoreResult({ hits, total, perfects, accuracy: Math.min(100, rawAcc) });
        if (hits === total && extraMissesRef.current === 0) {
          sound.playCorrect();
        } else {
          sound.playTap();
        }
      }, activePattern.beatsCount * beatMs + 260);
      trainerTimersRef.current.push(endId);
    }, startOffset);
    trainerTimersRef.current.push(startId);
  };

  const handleTrainerTap = () => {
    if (trainerPhase !== 'playing') return;

    const elapsedMs = performance.now() - patternStartTimeRef.current;
    const beatMs = (60 / trainerBpm) * 1000;

    let bestIdx = -1;
    let bestDiff = Infinity;

    activePattern.expectedBeats.forEach((eb, idx) => {
      if (matchedSetRef.current.has(idx)) return;
      const targetMs = eb * beatMs;
      const diff = Math.abs(elapsedMs - targetMs);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestIdx = idx;
      }
    });

    if (bestIdx !== -1 && bestDiff <= 200) {
      matchedSetRef.current.add(bestIdx);
      setMatchedIndices(Array.from(matchedSetRef.current));
      sound.playNote('C5', 0.14);

      if (bestDiff <= 95) {
        perfectCountRef.current += 1;
        setTapFeedback('perfect');
      } else {
        setTapFeedback('good');
      }
    } else {
      extraMissesRef.current += 1;
      sound.playWrong();
      setTapFeedback('miss');
    }
  };

  // Spacebar shortcut for Rhythm Trainer on desktop
  useEffect(() => {
    if (tab !== 'trainer' || trainerPhase !== 'playing') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        handleTrainerTap();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [tab, trainerPhase, patternIdx, trainerBpm]);

  return (
    <div className="pb-28 pt-4 px-4 max-w-xl mx-auto select-none space-y-5">
      {/* Header & Mode Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black text-slate-800 dark:text-white font-['Fredoka']">
            Ritmo y Metrónomo
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Entrena tu precisión temporal y domina cualquier compás
          </p>
        </div>

        <div className="flex bg-slate-200 dark:bg-slate-800 p-1 rounded-2xl self-start sm:self-auto">
          <button
            onClick={() => {
              sound.playTap();
              clearTrainerTimers();
              setTrainerPhase('idle');
              setTab('metronome');
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all ${
              tab === 'metronome'
                ? 'bg-white dark:bg-slate-700 text-duo-blue shadow-sm'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
            }`}
          >
            ⏱️ Metrónomo
          </button>
          <button
            onClick={() => {
              sound.playTap();
              setIsMetronomeRunning(false);
              setTab('trainer');
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all ${
              tab === 'trainer'
                ? 'bg-white dark:bg-slate-700 text-duo-green shadow-sm'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
            }`}
          >
            🥁 Toca el Ritmo
          </button>
        </div>
      </div>

      {/* TAB 1: METRONOME */}
      {tab === 'metronome' && (
        <div className="bg-white dark:bg-[#1b272c] p-6 rounded-3xl border-2 border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          {/* Visual Beat LEDs */}
          <div className="flex items-center justify-center gap-3 py-2">
            {Array.from({ length: beatsPerMeasure }).map((_, idx) => {
              const isActive = currentBeat === idx;
              const isAccent = idx === 0;
              return (
                <div
                  key={idx}
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center font-black text-sm transition-all duration-75 border-2 ${
                    isActive
                      ? isAccent
                        ? 'bg-duo-orange border-duo-orange-dark text-white scale-110 shadow-md'
                        : 'bg-duo-green border-duo-green-dark text-white scale-110 shadow-md'
                      : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400'
                  }`}
                >
                  {idx + 1}
                </div>
              );
            })}
          </div>

          {/* BPM Big Display & +/- Controls */}
          <div className="text-center space-y-3">
            <div className="inline-flex items-baseline space-x-2">
              <span className="text-5xl font-black text-slate-800 dark:text-white font-['Fredoka']">
                {bpm}
              </span>
              <span className="text-sm font-extrabold text-slate-400 uppercase">BPM</span>
            </div>

            <div className="flex items-center justify-center gap-2">
              <button
                onClick={() => setBpm((b) => Math.max(40, b - 5))}
                className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-black text-slate-600 dark:text-slate-300 hover:bg-slate-200"
              >
                -5
              </button>
              <button
                onClick={() => setBpm((b) => Math.max(40, b - 1))}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                type="range"
                min="40"
                max="220"
                value={bpm}
                onChange={(e) => setBpm(Number(e.target.value))}
                className="w-40 accent-duo-blue"
              />
              <button
                onClick={() => setBpm((b) => Math.min(220, b + 1))}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                onClick={() => setBpm((b) => Math.min(220, b + 5))}
                className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-black text-slate-600 dark:text-slate-300 hover:bg-slate-200"
              >
                +5
              </button>
            </div>
          </div>

          {/* Time Signature */}
          <div className="flex items-center justify-center gap-2">
            {(['4/4', '3/4', '2/4', '6/8'] as const).map((sig) => (
              <button
                key={sig}
                onClick={() => {
                  sound.playTap();
                  setTimeSig(sig);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all ${
                  timeSig === sig
                    ? 'bg-duo-blue text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                {sig}
              </button>
            ))}
          </div>

          {/* Start/Stop & Tap Tempo */}
          <div className="flex gap-3 pt-2">
            <button
              onClick={handleTapTempo}
              className="flex-1 py-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 font-black text-sm flex items-center justify-center space-x-2 transition-all active:scale-95"
            >
              <Hand className="w-4 h-4" />
              <span>Tap Tempo</span>
            </button>

            <button
              onClick={() => setIsMetronomeRunning(!isMetronomeRunning)}
              className={`flex-1 py-3.5 rounded-2xl font-black text-sm text-white shadow-duo-btn flex items-center justify-center space-x-2 transition-all active:translate-y-0.5 ${
                isMetronomeRunning ? 'bg-duo-red hover:bg-duo-red-dark' : 'bg-duo-green hover:bg-duo-green-dark'
              }`}
            >
              {isMetronomeRunning ? <Square className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white" />}
              <span>{isMetronomeRunning ? 'Detener' : 'Iniciar'}</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: RHYTHM TAP TRAINER */}
      {tab === 'trainer' && (
        <div className="space-y-4">
          {/* Pattern Selector */}
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
            {RHYTHM_PATTERNS.map((p, idx) => (
              <button
                key={p.id}
                onClick={() => {
                  sound.playTap();
                  clearTrainerTimers();
                  setTrainerPhase('idle');
                  setScoreResult(null);
                  setPatternIdx(idx);
                }}
                className={`px-3 py-1.5 rounded-2xl text-xs font-extrabold whitespace-nowrap transition-all ${
                  patternIdx === idx
                    ? 'bg-duo-green text-white shadow-duo-btn-sm'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>

          <div className="bg-white dark:bg-[#1b272c] p-5 rounded-3xl border-2 border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-black text-base text-slate-800 dark:text-white font-['Fredoka']">
                  {activePattern.name}
                </h3>
                <p className="text-xs text-slate-400">{activePattern.subtitle}</p>
              </div>

              <div className="flex items-center space-x-2 text-xs font-black text-slate-500">
                <span>{trainerBpm} BPM</span>
                <input
                  type="range"
                  min="60"
                  max="130"
                  value={trainerBpm}
                  disabled={trainerPhase === 'countin' || trainerPhase === 'playing'}
                  onChange={(e) => setTrainerBpm(Number(e.target.value))}
                  className="w-20 accent-duo-green"
                />
              </div>
            </div>

            {/* Visual Rhythm Sequence */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 flex items-center justify-around">
              {activePattern.displayTokens.map((tok, i) => {
                const isCursorHere = tok.beatOffset !== null && activeBeatPos === tok.beatOffset;
                const expectedIdx = tok.beatOffset !== null ? activePattern.expectedBeats.indexOf(tok.beatOffset) : -1;
                const isMatched = expectedIdx !== -1 && matchedIndices.includes(expectedIdx);

                return (
                  <div
                    key={i}
                    className={`flex flex-col items-center p-2 rounded-xl transition-all ${
                      isMatched
                        ? 'bg-duo-green/20 text-duo-green scale-110'
                        : isCursorHere
                        ? 'bg-duo-blue/20 text-duo-blue scale-110 ring-2 ring-duo-blue'
                        : 'text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <span className="text-3xl font-serif leading-none">{tok.symbol}</span>
                    <span className="text-[10px] font-black mt-1 opacity-75">{tok.label}</span>
                  </div>
                );
              })}
            </div>

            {/* Count-in / Feedback / Score Banner */}
            <div className="min-h-[36px] flex items-center justify-center">
              {trainerPhase === 'countin' && (
                <span className="text-sm font-black text-duo-orange animate-pulse">
                  Prepárate... {countInBeat}
                </span>
              )}
              {trainerPhase === 'playing' && tapFeedback && (
                <span
                  className={`text-sm font-black ${
                    tapFeedback === 'perfect'
                      ? 'text-duo-green'
                      : tapFeedback === 'good'
                      ? 'text-duo-blue'
                      : 'text-duo-red'
                  }`}
                >
                  {tapFeedback === 'perfect' ? '¡Perfecto!' : tapFeedback === 'good' ? '¡Bien!' : 'Fuera de tiempo'}
                </span>
              )}
              {trainerPhase === 'result' && scoreResult && (
                <div className="flex items-center space-x-3 px-4 py-2 rounded-2xl bg-duo-green/15 text-duo-green-dark dark:text-duo-green text-xs font-black">
                  <Trophy className="w-4 h-4 text-duo-yellow fill-duo-yellow" />
                  <span>
                    Precisión: {scoreResult.accuracy}% ({scoreResult.hits}/{scoreResult.total} golpes • {scoreResult.perfects} perfectos)
                  </span>
                </div>
              )}
            </div>

            {/* Main Action Pad */}
            {trainerPhase === 'playing' ? (
              <button
                type="button"
                onMouseDown={handleTrainerTap}
                onTouchStart={(e) => {
                  e.preventDefault();
                  handleTrainerTap();
                }}
                className="w-full py-8 rounded-3xl bg-duo-green hover:bg-duo-green-dark active:scale-95 text-white font-black text-lg shadow-duo-btn flex flex-col items-center justify-center space-y-1 transition-transform"
              >
                <Drum className="w-8 h-8" />
                <span>TOCAR RITMO</span>
                <span className="hidden md:inline text-[11px] opacity-80 font-bold">
                  (O presiona la Barra Espaciadora)
                </span>
              </button>
            ) : (
              <button
                onClick={startTrainerRound}
                className="w-full py-4 rounded-2xl bg-duo-blue hover:bg-duo-blue-dark text-white font-black text-sm shadow-duo-btn flex items-center justify-center space-x-2 active:translate-y-0.5"
              >
                {trainerPhase === 'result' ? <RotateCcw className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
                <span>{trainerPhase === 'result' ? 'Intentar de nuevo' : 'Iniciar Conteo (4 tiempos)'}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
