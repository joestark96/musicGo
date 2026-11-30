import React, { useState, useEffect } from 'react';
import { THEORY_TOPICS, AudioExample } from '../data/theoryData';
import { StaveVisualizer } from '../components/StaveVisualizer';
import { Clock, ChevronDown, ChevronUp, Volume2, Search, CheckCircle2, Circle, X } from 'lucide-react';
import { sound } from '../services/sound';

const READ_TOPICS_KEY = 'musicgo_read_theory_ids';

export const TheoryPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [selectedLevel, setSelectedLevel] = useState<string>('Todos');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedTopicId, setExpandedTopicId] = useState<string | null>('el-pentagrama-y-claves');
  const [readTopicIds, setReadTopicIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(READ_TOPICS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(READ_TOPICS_KEY, JSON.stringify(readTopicIds));
    } catch {
      // Ignore storage errors
    }
  }, [readTopicIds]);

  const categories = ['Todos', 'Fundamentos', 'Ritmo', 'Escalas', 'Armonía', 'Composición', 'Expresión'];
  const levels = ['Todos', 'Básico', 'Intermedio', 'Avanzado'];

  const filteredTopics = THEORY_TOPICS.filter((topic) => {
    const matchesCategory = selectedCategory === 'Todos' || topic.category === selectedCategory;
    const matchesLevel = selectedLevel === 'Todos' || topic.level === selectedLevel;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      topic.title.toLowerCase().includes(q) ||
      topic.subtitle.toLowerCase().includes(q) ||
      topic.summary.toLowerCase().includes(q) ||
      topic.sections.some(
        (s) =>
          s.heading.toLowerCase().includes(q) ||
          s.content.toLowerCase().includes(q) ||
          (s.bulletPoints && s.bulletPoints.some((b) => b.toLowerCase().includes(q)))
      );

    return matchesCategory && matchesLevel && matchesSearch;
  });

  const toggleExpand = (id: string) => {
    sound.playTap();
    setExpandedTopicId((prev) => (prev === id ? null : id));
  };

  const toggleRead = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const alreadyRead = readTopicIds.includes(id);
    if (alreadyRead) {
      sound.playTap();
      setReadTopicIds((prev) => prev.filter((item) => item !== id));
    } else {
      sound.playCorrect();
      setReadTopicIds((prev) => [...prev, id]);
    }
  };

  const handlePlayExample = async (ex: AudioExample) => {
    if (ex.playType === 'chord') {
      sound.playChord(ex.notes, 0.9);
    } else {
      for (let i = 0; i < ex.notes.length; i++) {
        sound.playNote(ex.notes[i], 0.45);
        if (i < ex.notes.length - 1) {
          await new Promise((r) => setTimeout(r, 320));
        }
      }
    }
  };

  const getLevelBadgeStyle = (level: string) => {
    if (level === 'Básico') return 'bg-duo-green/15 text-duo-green-dark dark:text-duo-green';
    if (level === 'Intermedio') return 'bg-duo-blue/15 text-duo-blue-dark dark:text-duo-blue';
    return 'bg-duo-purple/15 text-duo-purple-dark dark:text-duo-purple';
  };

  const readCount = readTopicIds.filter((id) => THEORY_TOPICS.some((t) => t.id === id)).length;
  const progressPercent = Math.round((readCount / THEORY_TOPICS.length) * 100);

  return (
    <div className="pb-28 pt-4 px-4 max-w-2xl mx-auto select-none space-y-5">
      {/* Header & Progress */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-black text-slate-800 dark:text-white font-['Fredoka']">
            Manual de Teoría Musical
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {THEORY_TOPICS.length} guías prácticas con ejemplos sonoros y pentagramas interactivos
          </p>
        </div>

        <div className="px-3 py-1.5 rounded-2xl bg-white dark:bg-[#1b272c] border border-slate-200 dark:border-slate-800 shadow-sm flex items-center space-x-2 self-start sm:self-auto">
          <CheckCircle2 className="w-4 h-4 text-duo-green" />
          <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
            {readCount}/{THEORY_TOPICS.length} leídos ({progressPercent}%)
          </span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Buscar tema, escala, cadencia, síncopa, modo..."
          className="w-full pl-10 pr-9 py-2.5 rounded-2xl bg-white dark:bg-[#1b272c] border-2 border-slate-200 dark:border-slate-800 focus:border-duo-blue focus:outline-none text-xs sm:text-sm font-bold text-slate-800 dark:text-white placeholder:text-slate-400 shadow-sm"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Category Pills */}
      <div className="space-y-2">
        <div className="flex space-x-2 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                sound.playTap();
                setSelectedCategory(cat);
              }}
              className={`px-3.5 py-1.5 rounded-2xl text-xs font-extrabold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-duo-green text-white shadow-duo-btn-sm'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Level Filter Pills */}
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 scrollbar-none">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 mr-1">
            Nivel:
          </span>
          {levels.map((lvl) => (
            <button
              key={lvl}
              onClick={() => {
                sound.playTap();
                setSelectedLevel(lvl);
              }}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold whitespace-nowrap transition-all ${
                selectedLevel === lvl
                  ? 'bg-duo-blue text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Theory Articles List */}
      <div className="space-y-4">
        {filteredTopics.length === 0 ? (
          <div className="p-8 text-center rounded-3xl bg-white dark:bg-[#1b272c] border-2 border-dashed border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-400">
            No se encontraron temas con ese filtro o búsqueda.
          </div>
        ) : (
          filteredTopics.map((topic) => {
            const isExpanded = expandedTopicId === topic.id;
            const isRead = readTopicIds.includes(topic.id);

            return (
              <div
                key={topic.id}
                className={`rounded-3xl border-2 transition-all duration-200 overflow-hidden bg-white dark:bg-[#1b272c] ${
                  isExpanded
                    ? 'border-duo-blue shadow-md'
                    : 'border-slate-200 dark:border-slate-800 shadow-sm'
                }`}
              >
                {/* Card Header */}
                <div
                  onClick={() => toggleExpand(topic.id)}
                  className="p-5 cursor-pointer flex items-center justify-between gap-3"
                >
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-black uppercase tracking-wider text-duo-blue">
                        {topic.category}
                      </span>
                      <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black ${getLevelBadgeStyle(topic.level)}`}>
                        {topic.level}
                      </span>
                      <div className="flex items-center text-[10px] font-bold text-slate-400 space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>{topic.readTime}</span>
                      </div>
                      {isRead && (
                        <span className="flex items-center space-x-0.5 text-[10px] font-black text-duo-green">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Leído</span>
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-extrabold text-slate-800 dark:text-white font-['Fredoka'] mt-1">
                      {topic.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {topic.subtitle}
                    </p>
                  </div>

                  <div className="p-2 text-slate-400 flex-shrink-0">
                    {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </div>
                </div>

                {/* Expanded Content */}
                {isExpanded && (
                  <div className="px-5 pb-6 border-t border-slate-100 dark:border-slate-800/80 pt-4 space-y-4">
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 leading-relaxed">
                      {topic.summary}
                    </p>

                    {/* Stave diagram if available */}
                    {topic.staveNotes && (
                      <div className="py-1">
                        <StaveVisualizer
                          clef={topic.clef || 'treble'}
                          timeSignature="none"
                          notes={topic.staveNotes}
                          height={150}
                          interactive={true}
                          showNoteNames={true}
                        />
                      </div>
                    )}

                    {/* Audio Examples Bar */}
                    {topic.audioExamples && topic.audioExamples.length > 0 && (
                      <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-2">
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                          Ejemplos sonoros interactivos (Toca para escuchar):
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {topic.audioExamples.map((ex, eIdx) => (
                            <button
                              key={eIdx}
                              type="button"
                              onClick={() => handlePlayExample(ex)}
                              className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-700 hover:bg-duo-blue hover:text-white border border-slate-200 dark:border-slate-600 text-xs font-extrabold text-slate-700 dark:text-slate-200 flex items-center space-x-1.5 shadow-sm transition-all active:scale-95"
                            >
                              <Volume2 className="w-3.5 h-3.5 text-duo-blue group-hover:text-white" />
                              <span>{ex.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Sections */}
                    {topic.sections.map((sec, idx) => (
                      <div key={idx} className="space-y-2 pt-1">
                        <h4 className="font-extrabold text-sm text-slate-800 dark:text-white font-['Fredoka']">
                          {sec.heading}
                        </h4>
                        {sec.content && (
                          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                            {sec.content}
                          </p>
                        )}

                        {sec.highlightBox && (
                          <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs font-bold text-amber-800 dark:text-amber-300">
                            💡 {sec.highlightBox}
                          </div>
                        )}

                        {sec.bulletPoints && (
                          <ul className="space-y-1.5 pl-2">
                            {sec.bulletPoints.map((pt, pIdx) => (
                              <li key={pIdx} className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 flex items-start space-x-2">
                                <span className="text-duo-green font-black">•</span>
                                <span>{pt}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}

                    {/* Mark as Read Footer */}
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                      <button
                        type="button"
                        onClick={(e) => toggleRead(topic.id, e)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center space-x-1.5 transition-all ${
                          isRead
                            ? 'bg-duo-green/15 text-duo-green-dark dark:text-duo-green'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-duo-green hover:text-white'
                        }`}
                      >
                        {isRead ? (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Tema completado</span>
                          </>
                        ) : (
                          <>
                            <Circle className="w-4 h-4" />
                            <span>Marcar como leído</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
