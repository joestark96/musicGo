import React from 'react';
import { Flame, Sparkles, Heart, Volume2, VolumeX, Moon, Sun } from 'lucide-react';
import { UserProfile } from '../types';
import { sound } from '../services/sound';

interface TopBarProps {
  profile: UserProfile;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onRefillHearts: () => void;
  onOpenLanding?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  profile,
  darkMode,
  onToggleDarkMode,
  onRefillHearts,
  onOpenLanding
}) => {
  const [soundOn, setSoundOn] = React.useState(sound.isSoundEnabled());

  const handleToggleSound = () => {
    const next = !soundOn;
    sound.setSoundEnabled(next);
    setSoundOn(next);
    if (next) sound.playTap();
  };

  return (
    <header
      className="sticky top-0 z-40 bg-white/95 dark:bg-[#131f24]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 pb-2.5 shadow-sm transition-colors"
      style={{ paddingTop: 'max(0.625rem, env(safe-area-inset-top))' }}
    >
      <div className="max-w-4xl mx-auto flex items-center justify-between gap-2">
        {/* Brand Logo */}
        <div
          onClick={onOpenLanding}
          className={`flex items-center shrink-0 ${onOpenLanding ? 'cursor-pointer group' : ''}`}
          title={onOpenLanding ? 'Ver Landing Page y Descargar APK v1.0.4' : undefined}
        >
          <div className="w-9 h-9 rounded-xl bg-duo-green overflow-hidden flex items-center justify-center shadow-duo-btn-sm group-hover:scale-105 transition-transform">
            <img src="./logo.png" alt="MusicGo!" className="w-full h-full object-cover" />
          </div>
        </div>

        {/* Gamification Stats & Quick Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* Streak Flame */}
          <div className="h-9 px-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 shadow-sm flex items-center justify-center gap-1">
            <Flame className="w-4 h-4 shrink-0 text-duo-orange animate-pulse fill-duo-orange" />
            <span className="font-extrabold text-sm leading-none text-duo-orange-dark dark:text-amber-400">
              {profile.streakDays}
            </span>
          </div>

          {/* XP Gems */}
          <div className="h-9 px-2.5 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/60 shadow-sm flex items-center justify-center gap-1">
            <Sparkles className="w-4 h-4 shrink-0 text-duo-blue fill-duo-blue" />
            <span className="font-extrabold text-sm leading-none text-duo-blue-dark dark:text-sky-400">
              {profile.xp}
            </span>
          </div>

          {/* Hearts / Lives */}
          <button
            onClick={onRefillHearts}
            title="Vidas. Toca para recargar"
            className="h-9 px-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors shadow-sm flex items-center justify-center gap-1"
          >
            <Heart className="w-4 h-4 shrink-0 text-duo-red fill-duo-red" />
            <span className="font-extrabold text-sm leading-none text-duo-red-dark dark:text-red-400">
              {profile.hearts}
            </span>
          </button>

          {/* Audio Sound Toggle */}
          <button
            onClick={handleToggleSound}
            className="w-9 h-9 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 hover:bg-slate-200/70 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors flex items-center justify-center shrink-0"
            title={soundOn ? 'Desactivar sonido' : 'Activar sonido'}
          >
            {soundOn ? <Volume2 className="w-4 h-4 text-duo-green" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
          </button>

          {/* Dark Mode Toggle */}
          <button
            onClick={onToggleDarkMode}
            className="w-9 h-9 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 hover:bg-slate-200/70 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors flex items-center justify-center shrink-0"
            title="Cambiar tema claro/oscuro"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>

          {/* Web & APK Landing Button */}
          {onOpenLanding && (
            <button
              onClick={onOpenLanding}
              className="hidden sm:flex h-9 px-2.5 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 text-xs font-black transition-all shadow-sm items-center justify-center shrink-0"
              title="Página web oficial y APK v1.0.4"
            >
              <span>APK v1.0.4</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
