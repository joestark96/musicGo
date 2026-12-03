import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, CheckCircle2, AlertCircle } from 'lucide-react';
import { sound } from '../services/sound';

const NOTE_STRINGS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const SOLFEGE_MAP: Record<string, string> = {
  'C': 'Do', 'C#': 'Do♯', 'D': 'Re', 'D#': 'Re♯', 'E': 'Mi',
  'F': 'Fa', 'F#': 'Fa♯', 'G': 'Sol', 'G#': 'Sol♯', 'A': 'La', 'A#': 'La♯', 'B': 'Si'
};

const INSTRUMENT_TUNINGS: Record<string, { label: string; strings: { note: string; name: string; freq: number }[] }> = {
  guitar: {
    label: 'Guitarra',
    strings: [
      { note: 'E2', name: '6ª Mi2', freq: 82.41 },
      { note: 'A2', name: '5ª La2', freq: 110.00 },
      { note: 'D3', name: '4ª Re3', freq: 146.83 },
      { note: 'G3', name: '3ª Sol3', freq: 196.00 },
      { note: 'B3', name: '2ª Si3', freq: 246.94 },
      { note: 'E4', name: '1ª Mi4', freq: 329.63 },
    ]
  },
  ukulele: {
    label: 'Ukulele',
    strings: [
      { note: 'G4', name: '4ª Sol4', freq: 392.00 },
      { note: 'C4', name: '3ª Do4', freq: 261.63 },
      { note: 'E4', name: '2ª Mi4', freq: 329.63 },
      { note: 'A4', name: '1ª La4', freq: 440.00 },
    ]
  },
  bass: {
    label: 'Bajo (4c)',
    strings: [
      { note: 'E1', name: '4ª Mi1', freq: 41.20 },
      { note: 'A1', name: '3ª La1', freq: 55.00 },
      { note: 'D2', name: '2ª Re2', freq: 73.42 },
      { note: 'G2', name: '1ª Sol2', freq: 98.00 },
    ]
  },
  violin: {
    label: 'Violín',
    strings: [
      { note: 'G3', name: '4ª Sol3', freq: 196.00 },
      { note: 'D4', name: '3ª Re4', freq: 293.66 },
      { note: 'A4', name: '2ª La4', freq: 440.00 },
      { note: 'E5', name: '1ª Mi5', freq: 659.25 },
    ]
  }
};

// Normalized Square Difference Function (NSDF / McLeod) pitch detection
// Returns Hz or -1 if silence / non-periodic background noise
const autoCorrelate = (buf: Float32Array, sampleRate: number): number => {
  const SIZE = buf.length;
  let rms = 0;
  for (let i = 0; i < SIZE; i++) {
    const val = buf[i];
    rms += val * val;
  }
  rms = Math.sqrt(rms / SIZE);
  // Reject quiet ambient/background noise
  if (rms < 0.012) return -1;

  const minLag = Math.max(16, Math.floor(sampleRate / 1400));
  const maxLag = Math.min(Math.floor(SIZE / 2), Math.floor(sampleRate / 40));
  if (maxLag <= minLag) return -1;

  const nsdf = new Float32Array(maxLag + 1);
  for (let tau = minLag; tau <= maxLag; tau++) {
    let acf = 0;
    let divisor = 0;
    const limit = SIZE - tau;
    for (let j = 0; j < limit; j++) {
      const a = buf[j];
      const b = buf[j + tau];
      acf += a * b;
      divisor += a * a + b * b;
    }
    nsdf[tau] = divisor > 0 ? (2 * acf) / divisor : 0;
  }

  // Find key maxima (positive lobes) and pick the first strong fundamental peak
  const peaks: { tau: number; val: number }[] = [];
  let inPositive = false;
  let bestTau = -1;
  let bestVal = -1;
  let globalMax = -1;

  for (let tau = minLag; tau <= maxLag; tau++) {
    const v = nsdf[tau];
    if (v > 0) {
      inPositive = true;
      if (v > bestVal) {
        bestVal = v;
        bestTau = tau;
      }
      if (v > globalMax) globalMax = v;
    } else if (inPositive) {
      if (bestTau > 0) peaks.push({ tau: bestTau, val: bestVal });
      inPositive = false;
      bestTau = -1;
      bestVal = -1;
    }
  }
  if (inPositive && bestTau > 0) {
    peaks.push({ tau: bestTau, val: bestVal });
  }

  // Require high periodicity clarity (>= 0.72) to ignore background room noise
  if (peaks.length === 0 || globalMax < 0.72) return -1;

  // Pick the first peak that reaches at least 90% of the global maximum (avoids octave errors)
  const threshold = Math.max(0.72, globalMax * 0.9);
  const chosen = peaks.find((p) => p.val >= threshold) || peaks[0];
  const maxpos = chosen.tau;

  // Parabolic interpolation for sub-sample precision
  let T0 = maxpos;
  if (maxpos > minLag && maxpos < maxLag) {
    const x1 = nsdf[maxpos - 1];
    const x2 = nsdf[maxpos];
    const x3 = nsdf[maxpos + 1];
    const a = (x1 + x3 - 2 * x2) / 2;
    const b = (x3 - x1) / 2;
    if (a !== 0) T0 = T0 - b / (2 * a);
  }

  const freq = sampleRate / T0;
  if (freq < 40 || freq > 1400) return -1;
  return freq;
};

export const TunerPage: React.FC = () => {
  const [isListening, setIsListening] = useState(false);
  const [refA4, setRefA4] = useState<440 | 432>(440);
  const [micError, setMicError] = useState<string | null>(null);
  const [detected, setDetected] = useState<{
    freq: number;
    note: string;
    solfege: string;
    octave: number;
    cents: number;
  } | null>(null);
  const [selectedInstrument, setSelectedInstrument] = useState<'guitar' | 'ukulele' | 'bass' | 'violin'>('guitar');

  const audioCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const smoothFreqRef = useRef<number | null>(null);

  const stopTuner = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    smoothFreqRef.current = null;
    setIsListening(false);
    setDetected(null);
  };

  useEffect(() => {
    return () => {
      stopTuner();
    };
  }, []);

  const startTuner = async () => {
    setMicError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicError('Tu dispositivo o navegador no soporta captura de micrófono (getUserMedia).');
      return;
    }

    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: false,
            autoGainControl: false,
            noiseSuppression: false
          }
        });
      } catch {
        // Fallback for Android devices that reject raw audio constraints
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }

      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      const source = ctx.createMediaStreamSource(stream);

      // Band-pass filter (55 Hz - 1500 Hz) to cut room rumble and high-frequency hiss
      const highpass = ctx.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.value = 55;
      highpass.Q.value = 0.7;

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 1500;
      lowpass.Q.value = 0.7;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 4096;

      // Android Chromium WebView requires an active sink on the audio graph to pull mic frames
      const silentGain = ctx.createGain();
      silentGain.gain.value = 0;

      source.connect(highpass);
      highpass.connect(lowpass);
      lowpass.connect(analyser);
      analyser.connect(silentGain);
      silentGain.connect(ctx.destination);

      audioCtxRef.current = ctx;
      streamRef.current = stream;
      setIsListening(true);

      const buffer = new Float32Array(analyser.fftSize);
      const recentFreqs: number[] = [];
      let silenceFrames = 0;
      let lastFrameTime = 0;

      const updatePitch = (now: number) => {
        // Run analysis at ~25-30 fps for responsiveness without CPU heat
        if (now - lastFrameTime >= 33) {
          lastFrameTime = now;
          analyser.getFloatTimeDomainData(buffer);
          const rawFreq = autoCorrelate(buffer, ctx.sampleRate);

          if (rawFreq > 0) {
            silenceFrames = 0;
            recentFreqs.push(rawFreq);
            if (recentFreqs.length > 3) recentFreqs.shift();

            // Require at least 2 consistent frames (median filter) to block single-frame noise spikes
            if (recentFreqs.length >= 2) {
              const sorted = [...recentFreqs].sort((a, b) => a - b);
              const medianFreq = sorted[Math.floor(sorted.length / 2)];
              const smoothed = smoothFreqRef.current
                ? Math.abs(medianFreq - smoothFreqRef.current) / smoothFreqRef.current > 0.25
                  ? medianFreq
                  : smoothFreqRef.current * 0.65 + medianFreq * 0.35
                : medianFreq;
              smoothFreqRef.current = smoothed;

              const midiFloat = 69 + 12 * Math.log2(smoothed / refA4);
              const midiRound = Math.round(midiFloat);
              const cents = Math.round((midiFloat - midiRound) * 100);
              const noteIdx = ((midiRound % 12) + 12) % 12;
              const note = NOTE_STRINGS[noteIdx];
              const octave = Math.floor(midiRound / 12) - 1;

              setDetected({
                freq: Number(smoothed.toFixed(1)),
                note,
                solfege: SOLFEGE_MAP[note] || note,
                octave,
                cents
              });
            }
          } else {
            silenceFrames += 1;
            if (silenceFrames > 14) {
              recentFreqs.length = 0;
              smoothFreqRef.current = null;
              setDetected(null);
            }
          }
        }

        rafRef.current = requestAnimationFrame(updatePitch);
      };

      rafRef.current = requestAnimationFrame(updatePitch);
    } catch (err) {
      const errMsg = err instanceof Error ? ` (${err.name}: ${err.message})` : '';
      setMicError(`No se pudo acceder al micrófono. Verifica los permisos de audio en tu navegador o dispositivo.${errMsg}`);
      stopTuner();
    }
  };

  // Restart loop if refA4 changes while listening
  useEffect(() => {
    if (isListening) {
      stopTuner();
      startTuner();
    }
  }, [refA4]);

  const isInTune = detected !== null && Math.abs(detected.cents) <= 5;
  const clampedCents = detected ? Math.max(-50, Math.min(50, detected.cents)) : 0;
  const needlePercent = 50 + clampedCents; // 0% to 100%

  return (
    <div className="pb-28 pt-4 px-4 max-w-xl mx-auto select-none space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-slate-800 dark:text-white font-['Fredoka']">
            Afinador Cromático
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Afina tu instrumento o voz en tiempo real con precisión
          </p>
        </div>

        {/* Reference A4 Toggle */}
        <div className="flex bg-slate-200 dark:bg-slate-800 p-1 rounded-2xl text-xs font-black">
          <button
            onClick={() => {
              sound.playTap();
              setRefA4(440);
            }}
            className={`px-2.5 py-1 rounded-xl transition-all ${
              refA4 === 440 ? 'bg-white dark:bg-slate-700 text-duo-green shadow-sm' : 'text-slate-500'
            }`}
          >
            440 Hz
          </button>
          <button
            onClick={() => {
              sound.playTap();
              setRefA4(432);
            }}
            className={`px-2.5 py-1 rounded-xl transition-all ${
              refA4 === 432 ? 'bg-white dark:bg-slate-700 text-duo-blue shadow-sm' : 'text-slate-500'
            }`}
          >
            432 Hz
          </button>
        </div>
      </div>

      {/* Main Tuner Display */}
      <div className="bg-white dark:bg-[#1b272c] p-6 rounded-3xl border-2 border-slate-200 dark:border-slate-800 shadow-sm space-y-6 text-center">
        {/* Note Readout */}
        <div className="space-y-1">
          <div
            className={`text-6xl font-black font-['Fredoka'] transition-colors ${
              !detected
                ? 'text-slate-300 dark:text-slate-700'
                : isInTune
                ? 'text-duo-green'
                : 'text-slate-800 dark:text-white'
            }`}
          >
            {detected ? `${detected.solfege}${detected.octave}` : '--'}
          </div>
          <div className="text-sm font-extrabold text-slate-400">
            {detected ? `${detected.note}${detected.octave} • ${detected.freq} Hz` : 'Pulsa Iniciar y toca una nota'}
          </div>
        </div>

        {/* Cents Meter */}
        <div className="space-y-2 max-w-sm mx-auto">
          <div className="flex justify-between text-[11px] font-black text-slate-400 px-1">
            <span>-50 ♭ (Grave)</span>
            <span className="text-duo-green">0 (Exacto)</span>
            <span>+50 ♯ (Agudo)</span>
          </div>

          <div className="relative h-6 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden">
            {/* Green center sweet spot */}
            <div className="absolute top-0 bottom-0 left-[45%] right-[45%] bg-duo-green/25 border-x border-duo-green/40" />

            {/* Needle indicator */}
            {detected && (
              <div
                className={`absolute top-0.5 bottom-0.5 w-2.5 -ml-1.25 rounded-full transition-all duration-75 shadow ${
                  isInTune ? 'bg-duo-green' : Math.abs(detected.cents) <= 15 ? 'bg-duo-yellow' : 'bg-duo-red'
                }`}
                style={{ left: `${needlePercent}%` }}
              />
            )}
          </div>

          {/* Status Message */}
          <div className="min-h-[28px] flex items-center justify-center pt-1">
            {detected ? (
              isInTune ? (
                <span className="inline-flex items-center space-x-1 text-xs font-black text-duo-green">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>¡Afinado! ({detected.cents > 0 ? `+${detected.cents}` : detected.cents} cents)</span>
                </span>
              ) : (
                <span className="text-xs font-black text-duo-orange">
                  {detected.cents < 0
                    ? `↑ Sube / Aprieta un poco (${detected.cents} cents)`
                    : `↓ Baja / Afloja un poco (+${detected.cents} cents)`}
                </span>
              )
            ) : (
              <span className="text-xs font-semibold text-slate-400">
                {isListening ? 'Escuchando micrófono...' : 'Micrófono en espera'}
              </span>
            )}
          </div>
        </div>

        {micError && (
          <div className="p-3 rounded-2xl bg-duo-red/10 border border-duo-red/30 text-duo-red text-xs font-bold flex items-center justify-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{micError}</span>
          </div>
        )}

        {/* Mic Toggle Button */}
        <button
          onClick={isListening ? stopTuner : startTuner}
          className={`w-full py-4 rounded-2xl font-black text-sm text-white shadow-duo-btn flex items-center justify-center space-x-2 transition-transform active:translate-y-0.5 ${
            isListening ? 'bg-duo-red hover:bg-duo-red-dark' : 'bg-duo-green hover:bg-duo-green-dark'
          }`}
        >
          {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          <span>{isListening ? 'Detener Afinador' : 'Activar Micrófono y Afinar'}</span>
        </button>
      </div>

      {/* Reference Tuning Fork / Instrument Strings */}
      <div className="bg-white dark:bg-[#1b272c] p-5 rounded-3xl border-2 border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-extrabold text-sm text-slate-700 dark:text-slate-200 uppercase tracking-wider">
            Diapasón de Referencia (Oído)
          </h3>

          <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            {(['guitar', 'ukulele', 'bass', 'violin'] as const).map((inst) => (
              <button
                key={inst}
                onClick={() => {
                  sound.playTap();
                  setSelectedInstrument(inst);
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-black transition-all ${
                  selectedInstrument === inst
                    ? 'bg-duo-blue text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                {INSTRUMENT_TUNINGS[inst].label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {INSTRUMENT_TUNINGS[selectedInstrument].strings.map((str) => (
            <button
              key={str.note}
              onClick={() => sound.playFreq(str.freq, 1.4)}
              className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70 hover:bg-duo-blue/10 border border-slate-200 dark:border-slate-700 hover:border-duo-blue flex items-center justify-between transition-all active:scale-95"
            >
              <div className="text-left">
                <div className="font-black text-sm text-slate-800 dark:text-white">
                  {str.name}
                </div>
                <div className="text-[10px] font-bold text-slate-400">
                  {str.note} • {str.freq} Hz
                </div>
              </div>
              <Volume2 className="w-4 h-4 text-duo-blue" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
