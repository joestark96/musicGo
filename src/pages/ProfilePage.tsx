import React, { useState, useEffect, useCallback } from 'react';
import { UserProfile } from '../types';
import { Trophy, Flame, Sparkles, BookCheck, RotateCcw, Pencil, Check, Sliders, Download, RefreshCw } from 'lucide-react';
import { sound } from '../services/sound';
import { storageService, DEFAULT_PROFILE } from '../services/storageService';
import pkg from '../../package.json';

const CURRENT_VERSION = pkg.version;
const VERSION_CHECK_URL = 'https://raw.githubusercontent.com/joestark96/musicGo/main/public/version.json';

function isNewerVersion(remote: string, current: string): boolean {
  const rParts = remote.replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0);
  const cParts = current.replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0);
  const len = Math.max(rParts.length, cParts.length);
  for (let i = 0; i < len; i++) {
    const r = rParts[i] || 0;
    const c = cParts[i] || 0;
    if (r > c) return true;
    if (r < c) return false;
  }
  return false;
}

const AVATAR_OPTIONS = ['🧙‍♂️', '🎹', '🎸', '🎻', '🎺', '🥁', '🦊', '🦉', '🎵'];

interface ProfilePageProps {
  profile: UserProfile;
  onProfileUpdate: (profile: UserProfile) => void;
}

const ALL_BADGES = [
  { id: 'first_step', name: 'Primer Acorde', desc: 'Completaste tu primera lección en MusicGo!', icon: '🎵' },
  { id: 'stave_reader', name: 'Ojo de Lince', desc: 'Identificaste notas en el pentagrama', icon: '🎼' },
  { id: 'piano_touch', name: 'Manos al Piano', desc: 'Tocaste notas en el teclado virtual', icon: '🎹' },
  { id: 'rhythm_master', name: 'Reloj Humano', desc: 'Dominaste los tiempos y figuras rítmicas', icon: '⏱️' },
  { id: 'xp_master', name: 'Prodigio Musical', desc: 'Alcanzaste más de 300 puntos de XP', icon: '⚡' },
  { id: 'composer', name: 'Joven Mozart', desc: 'Guardaste tu propia composición musical', icon: '🪄' }
];

export const ProfilePage: React.FC<ProfilePageProps> = ({
  profile,
  onProfileUpdate
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(profile.username);
  const [editAvatar, setEditAvatar] = useState(profile.avatar || '🧙‍♂️');
  const [instrument, setInstrument] = useState<'piano' | 'synth' | 'marimba'>(() => sound.getInstrument());
  const [updateStatus, setUpdateStatus] = useState<'idle' | 'checking' | 'available' | 'up-to-date' | 'error'>('idle');
  const [latestVersion, setLatestVersion] = useState<string | null>(null);
  const [apkDownloadUrl, setApkDownloadUrl] = useState<string>('');

  const checkForUpdates = useCallback(async (silent = false) => {
    if (!silent) sound.playTap();
    setUpdateStatus('checking');
    try {
      const res = await fetch(`${VERSION_CHECK_URL}?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) throw new Error('Network error');
      const data = await res.json();
      const remoteVer = String(data.version || '').trim();
      const apkUrl =
        data.apkUrl ||
        `https://github.com/joestark96/musicGo/raw/main/public/musicgo-v${remoteVer}.apk`;

      if (remoteVer && isNewerVersion(remoteVer, CURRENT_VERSION)) {
        setLatestVersion(remoteVer);
        setApkDownloadUrl(apkUrl);
        setUpdateStatus('available');
        if (!silent) sound.playCorrect();
      } else {
        setLatestVersion(remoteVer || CURRENT_VERSION);
        setUpdateStatus('up-to-date');
      }
    } catch {
      setUpdateStatus(silent ? 'idle' : 'error');
    }
  }, []);

  useEffect(() => {
    checkForUpdates(true);
  }, [checkForUpdates]);

  const handleSaveProfile = () => {
    const updated = storageService.updateProfileDetails(editName, editAvatar);
    onProfileUpdate(updated);
    setIsEditing(false);
    sound.playCorrect();
  };

  const handleInstrumentChange = (inst: 'piano' | 'synth' | 'marimba') => {
    sound.setInstrument(inst);
    setInstrument(inst);
    sound.playNote('C4', 0.3);
  };

  const handleResetProgress = () => {
    if (window.confirm('¿Seguro que deseas reiniciar tu progreso y volver al inicio?')) {
      storageService.saveProfile(DEFAULT_PROFILE);
      onProfileUpdate(DEFAULT_PROFILE);
      sound.playTap();
    }
  };

  const getLevelTitle = (xp: number) => {
    if (xp >= 500) return 'Maestro Armónico';
    if (xp >= 300) return 'Compositor Emergente';
    if (xp >= 150) return 'Lector de Claves';
    return 'Aprendiz de Solfeo';
  };

  return (
    <div className="pb-28 pt-4 px-4 max-w-xl mx-auto select-none space-y-6">
      {/* Profile Header */}
      <div className="bg-white dark:bg-[#1b272c] p-6 rounded-3xl border-2 border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-20 h-20 rounded-2xl bg-duo-green flex items-center justify-center text-4xl shadow-duo-btn-sm shrink-0">
              {profile.avatar || '🧙‍♂️'}
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-800 dark:text-white font-['Fredoka']">
                {profile.username}
              </h2>
              <span className="inline-block mt-1 px-3 py-0.5 rounded-full bg-duo-green/15 text-duo-green-dark dark:text-duo-green font-black text-xs">
                Nivel: {getLevelTitle(profile.xp)}
              </span>
              <p className="text-xs text-slate-400 mt-1">
                Miembro de MusicGo!
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              sound.playTap();
              setEditName(profile.username);
              setEditAvatar(profile.avatar || '🧙‍♂️');
              setIsEditing(!isEditing);
            }}
            className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300 transition-colors"
            title="Editar nombre y avatar"
          >
            <Pencil className="w-4 h-4" />
          </button>
        </div>

        {isEditing && (
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <div>
              <label className="text-[11px] font-black uppercase tracking-wider text-slate-400 block mb-1">
                Tu Nombre
              </label>
              <input
                type="text"
                maxLength={24}
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold text-sm text-slate-800 dark:text-white focus:outline-none focus:border-duo-green"
                placeholder="Tu nombre musical..."
              />
            </div>

            <div>
              <label className="text-[11px] font-black uppercase tracking-wider text-slate-400 block mb-1.5">
                Elige tu Avatar
              </label>
              <div className="flex flex-wrap gap-2">
                {AVATAR_OPTIONS.map((av) => (
                  <button
                    key={av}
                    type="button"
                    onClick={() => {
                      sound.playTap();
                      setEditAvatar(av);
                    }}
                    className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center border-2 transition-all ${
                      editAvatar === av
                        ? 'border-duo-green bg-duo-green/15 scale-110'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800'
                    }`}
                  >
                    {av}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleSaveProfile}
              className="w-full py-2.5 rounded-xl bg-duo-green hover:bg-duo-green-dark text-white font-black text-xs shadow-duo-btn-sm flex items-center justify-center space-x-1.5"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>Guardar Cambios</span>
            </button>
          </div>
        )}
      </div>

      {/* Stats Summary Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white dark:bg-[#1b272c] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 text-center shadow-sm">
          <Flame className="w-6 h-6 text-duo-orange fill-duo-orange mx-auto mb-1" />
          <div className="text-xl font-black text-slate-800 dark:text-white">
            {profile.streakDays}
          </div>
          <div className="text-[11px] font-bold text-slate-400 uppercase">
            Días Racha
          </div>
        </div>

        <div className="bg-white dark:bg-[#1b272c] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 text-center shadow-sm">
          <Sparkles className="w-6 h-6 text-duo-blue fill-duo-blue mx-auto mb-1" />
          <div className="text-xl font-black text-slate-800 dark:text-white">
            {profile.xp}
          </div>
          <div className="text-[11px] font-bold text-slate-400 uppercase">
            Total XP
          </div>
        </div>

        <div className="bg-white dark:bg-[#1b272c] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 text-center shadow-sm">
          <BookCheck className="w-6 h-6 text-duo-green mx-auto mb-1" />
          <div className="text-xl font-black text-slate-800 dark:text-white">
            {profile.completedLessonIds.length}
          </div>
          <div className="text-[11px] font-bold text-slate-400 uppercase">
            Lecciones
          </div>
        </div>

        <div className="bg-white dark:bg-[#1b272c] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 text-center shadow-sm">
          <Trophy className="w-6 h-6 text-duo-yellow fill-duo-yellow mx-auto mb-1" />
          <div className="text-xl font-black text-slate-800 dark:text-white">
            {profile.badges.length}
          </div>
          <div className="text-[11px] font-bold text-slate-400 uppercase">
            Insignias
          </div>
        </div>
      </div>

      {/* Badges / Medals Collection */}
      <div className="bg-white dark:bg-[#1b272c] p-5 rounded-3xl border-2 border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-base text-slate-800 dark:text-white font-['Fredoka']">
            Vitrina de Logros Musicales
          </h3>
          <span className="text-xs font-bold text-slate-400">
            {profile.badges.length} / {ALL_BADGES.length}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {ALL_BADGES.map((b) => {
            const isUnlocked = profile.badges.includes(b.id);
            return (
              <div
                key={b.id}
                className={`p-3 rounded-2xl border flex items-center space-x-3 transition-all ${
                  isUnlocked
                    ? 'border-duo-green/40 bg-duo-green/5 dark:bg-duo-green/10'
                    : 'border-slate-200 dark:border-slate-800 opacity-50 bg-slate-50 dark:bg-slate-900'
                }`}
              >
                <div className="text-3xl p-2 rounded-xl bg-white dark:bg-slate-800 shadow-sm">
                  {b.icon}
                </div>
                <div>
                  <div className="font-bold text-sm text-slate-800 dark:text-white">
                    {b.name}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {b.desc}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Settings, App Info & Reset */}
      <div className="bg-white dark:bg-[#1b272c] p-5 rounded-3xl border-2 border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <h3 className="font-extrabold text-base text-slate-800 dark:text-white font-['Fredoka']">
          Ajustes de la Aplicación
        </h3>

        {/* Global Instrument Selector */}
        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-2">
          <div className="flex items-center space-x-2 text-xs font-extrabold text-slate-600 dark:text-slate-300">
            <Sliders className="w-4 h-4 text-duo-blue" />
            <span>Instrumento Predeterminado</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
            {([
              { id: 'piano' as const, label: '🎹 Piano' },
              { id: 'marimba' as const, label: '🪘 Marimba' },
              { id: 'synth' as const, label: '🎛️ Synth' }
            ]).map((inst) => (
              <button
                key={inst.id}
                onClick={() => handleInstrumentChange(inst.id)}
                className={`py-1.5 rounded-lg text-xs font-black transition-all ${
                  instrument === inst.id
                    ? 'bg-duo-blue text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                {inst.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <img src="./logo.png" alt="MusicGo!" className="w-10 h-10 rounded-xl shadow-sm" />
              <div>
                <div className="font-extrabold text-sm text-slate-800 dark:text-white font-['Fredoka']">
                  MusicGo!
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Aprende Música Jugando
                </div>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-xl bg-duo-green/15 text-duo-green-dark dark:text-duo-green font-black text-xs">
              v{CURRENT_VERSION}
            </span>
          </div>

          {updateStatus === 'available' && latestVersion ? (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-extrabold text-emerald-800 dark:text-emerald-300">
                <span>🎉 ¡Nueva versión v{latestVersion} disponible!</span>
              </div>
              <a
                href={apkDownloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                download={`musicgo-v${latestVersion}.apk`}
                onClick={() => sound.playCorrect()}
                className="w-full py-2.5 px-4 rounded-xl bg-duo-green hover:bg-duo-green-dark text-white font-black text-xs flex items-center justify-center space-x-2 shadow-duo-btn-sm transition-transform active:translate-y-0.5"
              >
                <Download className="w-4 h-4" />
                <span>Descargar APK v{latestVersion}</span>
              </a>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {updateStatus === 'checking'
                  ? 'Buscando actualizaciones...'
                  : updateStatus === 'up-to-date'
                  ? `✅ Tienes la última versión (v${CURRENT_VERSION})`
                  : updateStatus === 'error'
                  ? '⚠️ Sin conexión para verificar'
                  : 'Comprobar si hay una nueva versión'}
              </span>
              <button
                type="button"
                onClick={() => checkForUpdates(false)}
                disabled={updateStatus === 'checking'}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-duo-blue text-slate-700 dark:text-slate-200 font-bold text-xs flex items-center space-x-1.5 shadow-sm transition-all disabled:opacity-60 shrink-0"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-duo-blue ${updateStatus === 'checking' ? 'animate-spin' : ''}`} />
                <span>Buscar</span>
              </button>
            </div>
          )}
        </div>

        <button
          onClick={handleResetProgress}
          className="w-full py-3 px-4 rounded-2xl border-2 border-slate-200 dark:border-slate-700 text-duo-red font-bold text-sm flex items-center justify-center space-x-2 hover:bg-red-50 dark:hover:bg-red-950/30 transition-all"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reiniciar Progreso de Aprendizaje</span>
        </button>
      </div>
    </div>
  );
};
