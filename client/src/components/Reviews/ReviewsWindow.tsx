import {
  type FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import iconReviews from '../../assets/icon-reviews.png';
import {
  loadCustomNotes,
  type ReviewEntry,
  reviewsData,
  saveCustomNotes,
} from './reviewsData';
import './ReviewsWindow.css';

interface ReviewsWindowProps {
  onClose: () => void;
  onMinimize?: () => void;
  isMinimized?: boolean;
}

type MenuKey = 'file' | 'edit' | 'format' | 'view' | 'help';
type FontSizeOption = 'small' | 'medium' | 'large';
type PaperThemeOption = 'white' | 'warm' | 'terminal';
type TypingSpeedOption = 'human' | 'chill' | 'fast';

interface TypingCursor {
  reviewIndex: number;
  phase: 'text' | 'preAuthor' | 'author' | 'betweenReviews' | 'done';
  charIndex: number;
  buffer: string;
}

const MENU_ITEMS: { key: MenuKey; label: string }[] = [
  { key: 'file', label: 'File' },
  { key: 'edit', label: 'Edit' },
  { key: 'format', label: 'Format' },
  { key: 'view', label: 'View' },
  { key: 'help', label: 'Help' },
];

function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getSpeedScale(speed: TypingSpeedOption): number {
  if (speed === 'chill') return 1.45;
  if (speed === 'fast') return 0.42;
  return 1;
}

function getCharDelay(char: string, speed: TypingSpeedOption): number {
  const scale = getSpeedScale(speed);
  if (char === ',' || char === ';') return Math.round(220 * scale);
  if (char === '.' || char === '!') return Math.round(randomBetween(380, 450) * scale);
  if (char === '—') return Math.round(200 * scale);
  if (char === ' ') return Math.round(randomBetween(45, 70) * scale);
  return Math.round(randomBetween(55, 115) * scale);
}

function formatAllReviewsText(entries: ReviewEntry[]): string {
  return entries.map((entry) => `${entry.text}\n— ${entry.author}`).join('\n\n\n');
}

function formatNotepadTimestamp(date: Date): string {
  const time = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const day = date.toLocaleDateString();
  return `${time} ${day}`;
}

export function ReviewsWindow({
  onClose,
  onMinimize,
  isMinimized = false,
}: ReviewsWindowProps) {
  const [customNotes, setCustomNotes] = useState<ReviewEntry[]>(() => loadCustomNotes());
  const allReviews = useMemo(() => [...reviewsData, ...customNotes], [customNotes]);

  const [displayedText, setDisplayedText] = useState('');
  const [timestampFooter, setTimestampFooter] = useState('');
  const [activeReviewIndex, setActiveReviewIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);

  const [openMenu, setOpenMenu] = useState<MenuKey | null>(null);
  const [wordWrap, setWordWrap] = useState(true);
  const [fontSize, setFontSize] = useState<FontSizeOption>('small');
  const [typingSpeed, setTypingSpeed] = useState<TypingSpeedOption>('human');
  const [showStatusBar, setShowStatusBar] = useState(true);
  const [paperTheme, setPaperTheme] = useState<PaperThemeOption>('white');
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState(false);

  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [noteAuthor, setNoteAuthor] = useState('');
  const [noteText, setNoteText] = useState('');
  const [aboutModalOpen, setAboutModalOpen] = useState(false);

  const editorRef = useRef<HTMLDivElement>(null);
  const menubarRef = useRef<HTMLDivElement>(null);
  const noteInputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | undefined>(undefined);
  const copyNoticeTimerRef = useRef<number | undefined>(undefined);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const prevScrollHeightRef = useRef(0);

  const allReviewsRef = useRef<ReviewEntry[]>(allReviews);
  const typingSpeedRef = useRef<TypingSpeedOption>(typingSpeed);
  const soundEnabledRef = useRef<boolean>(soundEnabled);
  const isPausedRef = useRef<boolean>(isPaused);

  const typingRef = useRef<TypingCursor>({
    reviewIndex: 0,
    phase: 'text',
    charIndex: 0,
    buffer: '',
  });

  useEffect(() => {
    allReviewsRef.current = allReviews;
  }, [allReviews]);

  useEffect(() => {
    typingSpeedRef.current = typingSpeed;
  }, [typingSpeed]);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  const clearTypingTimer = useCallback(() => {
    if (timerRef.current !== undefined) {
      window.clearTimeout(timerRef.current);
      timerRef.current = undefined;
    }
  }, []);

  const ensureAudioContext = useCallback((): AudioContext | null => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;

      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      return ctx;
    } catch {
      return null;
    }
  }, []);

  const playKeystrokeSound = useCallback(
    (isSpace: boolean, forcePlay = false) => {
      if (!forcePlay && !soundEnabledRef.current) return;
      const ctx = ensureAudioContext();
      if (!ctx || ctx.state !== 'running') return;

      try {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const startFreq = isSpace ? 620 : 780 + Math.random() * 90;

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(startFreq, now);
        osc.frequency.exponentialRampToValueAtTime(240, now + 0.028);

        gain.gain.setValueAtTime(isSpace ? 0.12 : 0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.032);
      } catch {
        // Ignore Web Audio errors in restricted environments
      }
    },
    [ensureAudioContext],
  );

  const handleToggleSound = useCallback(() => {
    const next = !soundEnabledRef.current;
    soundEnabledRef.current = next;
    setSoundEnabled(next);
    if (next) {
      const ctx = ensureAudioContext();
      if (ctx && ctx.state === 'suspended') {
        void ctx.resume().then(() => {
          if (soundEnabledRef.current) {
            playKeystrokeSound(false, true);
          }
        });
      } else {
        playKeystrokeSound(false, true);
      }
    }
  }, [ensureAudioContext, playKeystrokeSound]);

  const runTypeStep = useCallback(() => {
    if (isPausedRef.current) return;

    const cursor = typingRef.current;
    const list = allReviewsRef.current;
    const speed = typingSpeedRef.current;
    const scale = getSpeedScale(speed);

    if (cursor.reviewIndex >= list.length) {
      cursor.phase = 'done';
      setIsComplete(true);
      return;
    }

    const current = list[cursor.reviewIndex];
    setActiveReviewIndex(cursor.reviewIndex);

    if (cursor.phase === 'text') {
      if (cursor.charIndex < current.text.length) {
        const ch = current.text[cursor.charIndex];
        cursor.buffer += ch;
        cursor.charIndex += 1;
        setDisplayedText(cursor.buffer);
        playKeystrokeSound(ch === ' ');
        timerRef.current = window.setTimeout(runTypeStep, getCharDelay(ch, speed));
        return;
      }

      cursor.phase = 'preAuthor';
      cursor.charIndex = 0;
      timerRef.current = window.setTimeout(runTypeStep, Math.round(300 * scale));
      return;
    }

    if (cursor.phase === 'preAuthor') {
      cursor.buffer += '\n';
      cursor.phase = 'author';
      cursor.charIndex = 0;
      setDisplayedText(cursor.buffer);
      timerRef.current = window.setTimeout(runTypeStep, Math.round(randomBetween(55, 115) * scale));
      return;
    }

    if (cursor.phase === 'author') {
      const authorLine = `— ${current.author}`;
      if (cursor.charIndex < authorLine.length) {
        const ch = authorLine[cursor.charIndex];
        cursor.buffer += ch;
        cursor.charIndex += 1;
        setDisplayedText(cursor.buffer);
        playKeystrokeSound(ch === ' ');
        timerRef.current = window.setTimeout(runTypeStep, getCharDelay(ch, speed));
        return;
      }

      if (cursor.reviewIndex < list.length - 1) {
        cursor.phase = 'betweenReviews';
        timerRef.current = window.setTimeout(
          runTypeStep,
          Math.round(randomBetween(900, 1100) * scale),
        );
      } else {
        cursor.phase = 'done';
        setIsComplete(true);
      }
      return;
    }

    if (cursor.phase === 'betweenReviews') {
      cursor.buffer += '\n\n\n';
      cursor.reviewIndex += 1;
      cursor.charIndex = 0;
      cursor.phase = 'text';
      setActiveReviewIndex(cursor.reviewIndex);
      setDisplayedText(cursor.buffer);
      timerRef.current = window.setTimeout(runTypeStep, Math.round(randomBetween(55, 115) * scale));
    }
  }, [playKeystrokeSound]);

  const startTypingFromBeginning = useCallback(() => {
    clearTypingTimer();
    prevScrollHeightRef.current = 0;
    typingRef.current = {
      reviewIndex: 0,
      phase: 'text',
      charIndex: 0,
      buffer: '',
    };
    isPausedRef.current = false;
    setIsPaused(false);
    setIsComplete(false);
    setActiveReviewIndex(0);
    setDisplayedText('');
    setTimestampFooter('');
    if (editorRef.current) {
      editorRef.current.scrollTop = 0;
    }
    timerRef.current = window.setTimeout(runTypeStep, 60);
  }, [clearTypingTimer, runTypeStep]);

  useEffect(() => {
    startTypingFromBeginning();

    return () => {
      clearTypingTimer();
      if (copyNoticeTimerRef.current !== undefined) {
        window.clearTimeout(copyNoticeTimerRef.current);
      }
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, [startTypingFromBeginning, clearTypingTimer]);

  const handleTogglePause = useCallback(() => {
    if (typingRef.current.phase === 'done') return;

    setIsPaused((prev) => {
      const next = !prev;
      isPausedRef.current = next;
      if (next) {
        clearTypingTimer();
      } else {
        clearTypingTimer();
        timerRef.current = window.setTimeout(runTypeStep, 60);
      }
      return next;
    });
  }, [clearTypingTimer, runTypeStep]);

  const handleShowAllInstantly = useCallback(() => {
    clearTypingTimer();
    setOpenMenu(null);
    const list = allReviewsRef.current;
    const fullText = formatAllReviewsText(list);
    typingRef.current = {
      reviewIndex: Math.max(0, list.length - 1),
      phase: 'done',
      charIndex: 0,
      buffer: fullText,
    };
    isPausedRef.current = false;
    setIsPaused(false);
    setIsComplete(true);
    setActiveReviewIndex(Math.max(0, list.length - 1));
    setDisplayedText(fullText);
  }, [clearTypingTimer]);

  const handleSaveAsFile = useCallback(() => {
    const content = timestampFooter
      ? `${formatAllReviewsText(allReviewsRef.current)}\n\n${timestampFooter}`
      : formatAllReviewsText(allReviewsRef.current);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'MLSC_Reviews.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setOpenMenu(null);
  }, [timestampFooter]);

  const handleCopyAll = useCallback(async () => {
    const content = timestampFooter
      ? `${formatAllReviewsText(allReviewsRef.current)}\n\n${timestampFooter}`
      : formatAllReviewsText(allReviewsRef.current);

    try {
      await navigator.clipboard.writeText(content);
    } catch {
      const temp = document.createElement('textarea');
      temp.value = content;
      temp.style.position = 'fixed';
      temp.style.opacity = '0';
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      document.body.removeChild(temp);
    }

    setCopiedNotice(true);
    if (copyNoticeTimerRef.current !== undefined) {
      window.clearTimeout(copyNoticeTimerRef.current);
    }
    copyNoticeTimerRef.current = window.setTimeout(() => {
      setCopiedNotice(false);
    }, 2500);
    setOpenMenu(null);
  }, [timestampFooter]);

  const handleInsertTimeDate = useCallback(() => {
    const stamp = formatNotepadTimestamp(new Date());
    setTimestampFooter((prev) => (prev ? `${prev}\n${stamp}` : stamp));
    setOpenMenu(null);
  }, []);

  const handleOpenNoteModal = useCallback(() => {
    setOpenMenu(null);
    setNoteModalOpen(true);
  }, []);

  const handleSubmitNote = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const trimmedAuthor = noteAuthor.trim();
      const trimmedText = noteText.trim();
      if (!trimmedAuthor || !trimmedText) return;

      const newEntry: ReviewEntry = { author: trimmedAuthor, text: trimmedText };
      const updatedCustom = [...customNotes, newEntry];
      const nextAll = [...reviewsData, ...updatedCustom];

      allReviewsRef.current = nextAll;
      setCustomNotes(updatedCustom);
      saveCustomNotes(updatedCustom);

      setNoteAuthor('');
      setNoteText('');
      setNoteModalOpen(false);

      if (typingRef.current.phase === 'done') {
        clearTypingTimer();
        typingRef.current = {
          reviewIndex: nextAll.length - 2,
          phase: 'betweenReviews',
          charIndex: 0,
          buffer: typingRef.current.buffer,
        };
        isPausedRef.current = false;
        setIsPaused(false);
        setIsComplete(false);
        timerRef.current = window.setTimeout(runTypeStep, 180);
      }
    },
    [customNotes, noteAuthor, noteText, clearTypingTimer, runTypeStep],
  );

  useEffect(() => {
    if (noteModalOpen) {
      noteInputRef.current?.focus();
    }
  }, [noteModalOpen]);

  useEffect(() => {
    if (!openMenu) return;

    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (target && menubarRef.current && !menubarRef.current.contains(target)) {
        setOpenMenu(null);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [openMenu]);

  useEffect(() => {
    if (isMinimized) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'F5' && !noteModalOpen && !aboutModalOpen) {
        event.preventDefault();
        handleInsertTimeDate();
        return;
      }

      if (event.key === 'Escape') {
        if (aboutModalOpen) {
          setAboutModalOpen(false);
        } else if (noteModalOpen) {
          setNoteModalOpen(false);
        } else if (openMenu !== null) {
          setOpenMenu(null);
        } else {
          onClose();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [
    isMinimized,
    aboutModalOpen,
    noteModalOpen,
    openMenu,
    onClose,
    handleInsertTimeDate,
  ]);

  const fullVisibleText = useMemo(() => {
    if (!timestampFooter) return displayedText;
    if (!displayedText) return timestampFooter;
    return `${displayedText}\n\n${timestampFooter}`;
  }, [displayedText, timestampFooter]);

  useEffect(() => {
    const el = editorRef.current;
    if (!el || isMinimized) return;

    const currentHeight = el.scrollHeight;
    if (currentHeight > prevScrollHeightRef.current) {
      const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 100;
      if (nearBottom) {
        el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
      }
      prevScrollHeightRef.current = currentHeight;
    }
  }, [fullVisibleText, isMinimized]);

  const { lineNumber, colNumber } = useMemo(() => {
    const lines = fullVisibleText.split('\n');
    return {
      lineNumber: lines.length,
      colNumber: lines[lines.length - 1].length + 1,
    };
  }, [fullVisibleText]);

  const currentAuthorName = allReviews[activeReviewIndex]?.author ?? 'MLSC';
  const statusLabel = useMemo(() => {
    if (copiedNotice) return '✓ Copied to clipboard!';
    if (isPaused) return '⏸ Paused';
    if (isComplete) return '✓ All reviews loaded';
    return `✍️ Typing ${currentAuthorName}'s review...`;
  }, [copiedNotice, isPaused, isComplete, currentAuthorName]);

  const themeClass =
    paperTheme === 'warm'
      ? ' mlsc-reviews-theme-warm'
      : paperTheme === 'terminal'
        ? ' mlsc-reviews-theme-terminal'
        : '';

  const sizeClass =
    fontSize === 'medium'
      ? ' mlsc-reviews-size-medium'
      : fontSize === 'large'
        ? ' mlsc-reviews-size-large'
        : ' mlsc-reviews-size-small';

  return (
    <div
      className={`mlsc-reviews-layer${isMinimized ? ' mlsc-reviews-hidden' : ''}`}
      onClick={(e) => {
        e.stopPropagation();
        if (soundEnabledRef.current) {
          ensureAudioContext();
        }
      }}
    >
      <section
        className={`mlsc-reviews-window${isMaximized ? ' mlsc-reviews-maximized' : ''}`}
        role="dialog"
        aria-label="Reviews.txt - Notepad"
      >
        <header className="mlsc-reviews-titlebar">
          <div className="mlsc-reviews-title-left">
            <img
              src={iconReviews}
              alt=""
              className="mlsc-reviews-icon"
              draggable={false}
            />
            <span className="mlsc-reviews-title">Reviews.txt - Notepad</span>
          </div>

          <div className="mlsc-reviews-controls">
            <button
              type="button"
              className="mlsc-reviews-btn"
              aria-label="Minimize window"
              onClick={onMinimize ?? onClose}
            >
              _
            </button>
            <button
              type="button"
              className="mlsc-reviews-btn"
              aria-label={isMaximized ? 'Restore window' : 'Maximize window'}
              onClick={() => setIsMaximized((prev) => !prev)}
            >
              □
            </button>
            <button
              type="button"
              className="mlsc-reviews-btn mlsc-reviews-btn-close"
              aria-label="Close window"
              onClick={onClose}
            >
              X
            </button>
          </div>
        </header>

        <div
          ref={menubarRef}
          className="mlsc-reviews-menubar"
          role="menubar"
          aria-label="Notepad menu"
        >
          <div className="mlsc-reviews-menu-list">
            {MENU_ITEMS.map(({ key, label }) => {
              const isOpen = openMenu === key;
              return (
                <div key={key} className="mlsc-reviews-menu-group">
                  <button
                    type="button"
                    role="menuitem"
                    aria-haspopup="true"
                    aria-expanded={isOpen}
                    className={`mlsc-reviews-menu-item${isOpen ? ' mlsc-reviews-menu-active' : ''}`}
                    onClick={() => setOpenMenu((prev) => (prev === key ? null : key))}
                    onMouseEnter={() => {
                      if (openMenu !== null && openMenu !== key) {
                        setOpenMenu(key);
                      }
                    }}
                  >
                    {label}
                  </button>

                  {isOpen && key === 'file' && (
                    <div className="mlsc-reviews-dropdown" role="menu">
                      <button
                        type="button"
                        role="menuitem"
                        className="mlsc-reviews-dropdown-item"
                        onClick={() => {
                          setOpenMenu(null);
                          if (soundEnabledRef.current) {
                            ensureAudioContext();
                          }
                          startTypingFromBeginning();
                        }}
                      >
                        <span>Replay Reviews</span>
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="mlsc-reviews-dropdown-item"
                        disabled={isComplete}
                        onClick={() => {
                          setOpenMenu(null);
                          handleTogglePause();
                        }}
                      >
                        <span>{isPaused ? 'Resume' : 'Pause'}</span>
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="mlsc-reviews-dropdown-item"
                        disabled={isComplete}
                        onClick={() => {
                          setOpenMenu(null);
                          handleShowAllInstantly();
                        }}
                      >
                        <span>Show All Instantly</span>
                      </button>
                      <div className="mlsc-reviews-dropdown-divider" />
                      <button
                        type="button"
                        role="menuitem"
                        className="mlsc-reviews-dropdown-item"
                        onClick={handleSaveAsFile}
                      >
                        <span>Save As Reviews.txt</span>
                      </button>
                      <div className="mlsc-reviews-dropdown-divider" />
                      <button
                        type="button"
                        role="menuitem"
                        className="mlsc-reviews-dropdown-item"
                        onClick={() => {
                          setOpenMenu(null);
                          onClose();
                        }}
                      >
                        <span>Exit</span>
                      </button>
                    </div>
                  )}

                  {isOpen && key === 'edit' && (
                    <div className="mlsc-reviews-dropdown" role="menu">
                      <button
                        type="button"
                        role="menuitem"
                        className="mlsc-reviews-dropdown-item"
                        onClick={() => {
                          void handleCopyAll();
                        }}
                      >
                        <span>Copy All Reviews</span>
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="mlsc-reviews-dropdown-item"
                        onClick={handleOpenNoteModal}
                      >
                        <span>Leave a Note...</span>
                      </button>
                      <div className="mlsc-reviews-dropdown-divider" />
                      <button
                        type="button"
                        role="menuitem"
                        className="mlsc-reviews-dropdown-item"
                        onClick={handleInsertTimeDate}
                      >
                        <span>Time/Date</span>
                        <span className="mlsc-reviews-dropdown-shortcut">F5</span>
                      </button>
                    </div>
                  )}

                  {isOpen && key === 'format' && (
                    <div className="mlsc-reviews-dropdown" role="menu">
                      <button
                        type="button"
                        role="menuitemcheckbox"
                        aria-checked={wordWrap}
                        className="mlsc-reviews-dropdown-item"
                        onClick={() => {
                          setWordWrap((prev) => !prev);
                          setOpenMenu(null);
                        }}
                      >
                        {wordWrap && (
                          <span className="mlsc-reviews-dropdown-check" aria-hidden="true">
                            ✓
                          </span>
                        )}
                        <span>Word Wrap</span>
                      </button>
                      <div className="mlsc-reviews-dropdown-divider" />
                      <div className="mlsc-reviews-dropdown-section-label">Font Size</div>
                      {(
                        [
                          ['small', 'Small (13px)'],
                          ['medium', 'Medium (15px)'],
                          ['large', 'Large (17px)'],
                        ] as const
                      ).map(([val, text]) => (
                        <button
                          key={val}
                          type="button"
                          role="menuitemradio"
                          aria-checked={fontSize === val}
                          className="mlsc-reviews-dropdown-item"
                          onClick={() => {
                            setFontSize(val);
                            setOpenMenu(null);
                          }}
                        >
                          {fontSize === val && (
                            <span className="mlsc-reviews-dropdown-check" aria-hidden="true">
                              ✓
                            </span>
                          )}
                          <span>{text}</span>
                        </button>
                      ))}
                      <div className="mlsc-reviews-dropdown-divider" />
                      <div className="mlsc-reviews-dropdown-section-label">Typing Speed</div>
                      {(
                        [
                          ['human', 'Human (Default)'],
                          ['chill', 'Chill'],
                          ['fast', 'Fast'],
                        ] as const
                      ).map(([val, text]) => (
                        <button
                          key={val}
                          type="button"
                          role="menuitemradio"
                          aria-checked={typingSpeed === val}
                          className="mlsc-reviews-dropdown-item"
                          onClick={() => {
                            setTypingSpeed(val);
                            setOpenMenu(null);
                          }}
                        >
                          {typingSpeed === val && (
                            <span className="mlsc-reviews-dropdown-check" aria-hidden="true">
                              ✓
                            </span>
                          )}
                          <span>{text}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {isOpen && key === 'view' && (
                    <div className="mlsc-reviews-dropdown" role="menu">
                      <button
                        type="button"
                        role="menuitemcheckbox"
                        aria-checked={showStatusBar}
                        className="mlsc-reviews-dropdown-item"
                        onClick={() => {
                          setShowStatusBar((prev) => !prev);
                          setOpenMenu(null);
                        }}
                      >
                        {showStatusBar && (
                          <span className="mlsc-reviews-dropdown-check" aria-hidden="true">
                            ✓
                          </span>
                        )}
                        <span>Status Bar</span>
                      </button>
                      <button
                        type="button"
                        role="menuitemcheckbox"
                        aria-checked={soundEnabled}
                        className="mlsc-reviews-dropdown-item"
                        onClick={() => {
                          handleToggleSound();
                          setOpenMenu(null);
                        }}
                      >
                        {soundEnabled && (
                          <span className="mlsc-reviews-dropdown-check" aria-hidden="true">
                            ✓
                          </span>
                        )}
                        <span>Keypress Sound</span>
                      </button>
                      <div className="mlsc-reviews-dropdown-divider" />
                      <div className="mlsc-reviews-dropdown-section-label">Paper Theme</div>
                      {(
                        [
                          ['white', 'Classic White'],
                          ['warm', 'Warm Paper (#fdfbf0)'],
                          ['terminal', 'Retro Terminal'],
                        ] as const
                      ).map(([val, text]) => (
                        <button
                          key={val}
                          type="button"
                          role="menuitemradio"
                          aria-checked={paperTheme === val}
                          className="mlsc-reviews-dropdown-item"
                          onClick={() => {
                            setPaperTheme(val);
                            setOpenMenu(null);
                          }}
                        >
                          {paperTheme === val && (
                            <span className="mlsc-reviews-dropdown-check" aria-hidden="true">
                              ✓
                            </span>
                          )}
                          <span>{text}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {isOpen && key === 'help' && (
                    <div className="mlsc-reviews-dropdown" role="menu">
                      <button
                        type="button"
                        role="menuitem"
                        className="mlsc-reviews-dropdown-item"
                        onClick={() => {
                          setOpenMenu(null);
                          setAboutModalOpen(true);
                        }}
                      >
                        <span>About Notepad</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mlsc-reviews-toolbar-actions">
            <button
              type="button"
              className={`mlsc-reviews-tool-btn${isPaused ? ' mlsc-reviews-tool-active' : ''}`}
              disabled={isComplete}
              onClick={handleTogglePause}
              title={isPaused ? 'Resume typing' : 'Pause typing'}
              aria-label={isPaused ? 'Resume typing' : 'Pause typing'}
            >
              {isPaused ? '▶ Resume' : '⏸ Pause'}
            </button>
            <button
              type="button"
              className="mlsc-reviews-tool-btn"
              disabled={isComplete}
              onClick={handleShowAllInstantly}
              title="Skip typewriter and show all reviews"
              aria-label="Show all reviews instantly"
            >
              ⏭ Show All
            </button>
            <button
              type="button"
              className={`mlsc-reviews-tool-btn${soundEnabled ? ' mlsc-reviews-tool-active' : ''}`}
              onClick={handleToggleSound}
              title={soundEnabled ? 'Mute keypress sound' : 'Enable keypress sound'}
              aria-label={soundEnabled ? 'Mute keypress sound' : 'Enable keypress sound'}
            >
              {soundEnabled ? '🔊' : '🔇'}
            </button>
            <button
              type="button"
              className="mlsc-reviews-tool-btn"
              onClick={() => {
                if (soundEnabledRef.current) {
                  ensureAudioContext();
                }
                startTypingFromBeginning();
              }}
              aria-label="Replay reviews typewriter"
            >
              ↺ Replay
            </button>
          </div>
        </div>

        <div className="mlsc-reviews-body-wrap">
          <div
            ref={editorRef}
            className={`mlsc-reviews-editor${themeClass}${sizeClass}`}
            aria-live="polite"
            onClick={() => setOpenMenu(null)}
          >
            <p className={`mlsc-reviews-text${wordWrap ? '' : ' mlsc-reviews-nowrap'}`}>
              {fullVisibleText}
              <span className="mlsc-reviews-cursor" aria-hidden="true">
                █
              </span>
            </p>
          </div>
        </div>

        {showStatusBar && (
          <footer className="mlsc-reviews-statusbar" aria-live="polite">
            <div className="mlsc-reviews-status-panel mlsc-reviews-status-main">
              {statusLabel}
            </div>
            <div className="mlsc-reviews-status-right">
              <div className="mlsc-reviews-status-panel">
                Review {Math.min(activeReviewIndex + 1, allReviews.length)} / {allReviews.length}
              </div>
              <div className="mlsc-reviews-status-panel">
                Ln {lineNumber}, Col {colNumber}
              </div>
            </div>
          </footer>
        )}

        {noteModalOpen && (
          <div
            className="mlsc-reviews-modal-backdrop"
            onClick={() => setNoteModalOpen(false)}
          >
            <div
              className="mlsc-reviews-modal"
              role="dialog"
              aria-label="Leave a Note"
              onClick={(e) => e.stopPropagation()}
            >
              <header className="mlsc-reviews-titlebar">
                <div className="mlsc-reviews-title-left">
                  <img src={iconReviews} alt="" className="mlsc-reviews-icon" draggable={false} />
                  <span className="mlsc-reviews-title">Leave a Note</span>
                </div>
                <div className="mlsc-reviews-controls">
                  <button
                    type="button"
                    className="mlsc-reviews-btn mlsc-reviews-btn-close"
                    aria-label="Close Leave a Note"
                    onClick={() => setNoteModalOpen(false)}
                  >
                    X
                  </button>
                </div>
              </header>

              <form className="mlsc-reviews-modal-body" onSubmit={handleSubmitNote}>
                <label className="mlsc-reviews-field">
                  <span className="mlsc-reviews-field-label">Your Name</span>
                  <input
                    ref={noteInputRef}
                    type="text"
                    className="mlsc-reviews-input"
                    placeholder="e.g. Ananya"
                    value={noteAuthor}
                    onChange={(e) => setNoteAuthor(e.target.value)}
                    maxLength={40}
                    required
                  />
                </label>

                <label className="mlsc-reviews-field">
                  <span className="mlsc-reviews-field-label">Your Review</span>
                  <textarea
                    className="mlsc-reviews-textarea"
                    placeholder="Share your MLSC experience..."
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    maxLength={280}
                    required
                  />
                </label>

                <div className="mlsc-reviews-modal-actions">
                  <button
                    type="button"
                    className="mlsc-reviews-xp-btn"
                    onClick={() => setNoteModalOpen(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="mlsc-reviews-xp-btn mlsc-reviews-xp-btn-primary"
                  >
                    Add Note
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {aboutModalOpen && (
          <div
            className="mlsc-reviews-modal-backdrop"
            onClick={() => setAboutModalOpen(false)}
          >
            <div
              className="mlsc-reviews-modal"
              role="dialog"
              aria-label="About Notepad"
              onClick={(e) => e.stopPropagation()}
            >
              <header className="mlsc-reviews-titlebar">
                <div className="mlsc-reviews-title-left">
                  <img src={iconReviews} alt="" className="mlsc-reviews-icon" draggable={false} />
                  <span className="mlsc-reviews-title">About Notepad</span>
                </div>
                <div className="mlsc-reviews-controls">
                  <button
                    type="button"
                    className="mlsc-reviews-btn mlsc-reviews-btn-close"
                    aria-label="Close About Notepad"
                    onClick={() => setAboutModalOpen(false)}
                  >
                    X
                  </button>
                </div>
              </header>

              <div className="mlsc-reviews-modal-body">
                <div className="mlsc-reviews-about-row">
                  <img
                    src={iconReviews}
                    alt=""
                    className="mlsc-reviews-about-icon"
                    draggable={false}
                  />
                  <p className="mlsc-reviews-about-copy">
                    MLSC Explorer Notepad — Real voices &amp; experiences from the MLSC CCOEW
                    community!
                  </p>
                </div>
                <div className="mlsc-reviews-modal-actions">
                  <button
                    type="button"
                    className="mlsc-reviews-xp-btn mlsc-reviews-xp-btn-primary"
                    onClick={() => setAboutModalOpen(false)}
                  >
                    OK
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
