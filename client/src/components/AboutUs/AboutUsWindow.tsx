import {
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { aboutData } from './aboutData';
import {
  BlueUnderlineDoodle,
  BrushHighlightDoodle,
  CornerPencilDoodle,
  HeaderDoodleLogo,
  LaptopCodeDoodle,
  LiveSketchWrapper,
  MiniCodeWindowDoodle,
  MiniLaptopDoodle,
  MiniNetworkingDoodle,
  MiniTrophyDoodle,
  PaintAppIcon,
  PaintToolIcon,
  type PaintToolId,
  RocketMissionDoodle,
  SketchStarDoodle,
  SketchySvgDefs,
  SlashDividerDoodle,
  SparklesDoodle,
  TargetArrowDoodle,
  ValuePillDoodle,
  VerticalDividerDoodle,
  WaveDividerDoodle,
} from './PaintDoodles';
import './AboutUsWindow.css';

interface AboutUsWindowProps {
  onClose: () => void;
  onMinimize?: () => void;
  isMinimized?: boolean;
}

type MenuKey = 'file' | 'edit' | 'view' | 'image' | 'colors' | 'help';
type SizeOption = 'small' | 'medium' | 'large';
type PaletteMode = 'classic' | 'pastel';
type SectionKey = 'mission' | 'vision' | 'what' | 'values' | 'footer';

interface ToolMeta {
  id: PaintToolId;
  label: string;
  hint: string;
}

const TOOL_LIST: ToolMeta[] = [
  { id: 'freeSelect', label: 'Free-Form Select', hint: 'Browse mode: hover cards or click tools freely.' },
  { id: 'select', label: 'Select', hint: 'Cursor mode: select text and hover cards.' },
  { id: 'eraser', label: 'Eraser', hint: 'Erases only your drawn doodles on the canvas.' },
  { id: 'fill', label: 'Fill With Color', hint: 'Click canvas to add a soft pastel wash.' },
  { id: 'eyedropper', label: 'Pick Color', hint: 'Click any doodle stroke or swatch to pick color.' },
  { id: 'magnifier', label: 'Magnifier', hint: 'Click canvas to toggle 100% / 115% zoom.' },
  { id: 'pencil', label: 'Pencil', hint: 'Draw crisp freehand pixel lines on the page.' },
  { id: 'brush', label: 'Brush', hint: 'Paint smooth strokes (choose size below).' },
  { id: 'airbrush', label: 'Airbrush', hint: 'Hold and drag to spray retro paint dots.' },
  { id: 'text', label: 'Text', hint: 'Click anywhere on the sheet to type a note.' },
  { id: 'line', label: 'Line', hint: 'Click and drag to draw a straight line.' },
  { id: 'curve', label: 'Curve', hint: 'Click and drag to draw a curved stroke.' },
  { id: 'rectangle', label: 'Rectangle', hint: 'Click and drag to draw a rectangle.' },
  { id: 'roundedRect', label: 'Rounded Rectangle', hint: 'Click and drag a rounded rectangle.' },
  { id: 'ellipse', label: 'Ellipse', hint: 'Click and drag to draw an oval or circle.' },
  { id: 'sparkle', label: 'Sparkle Stamp', hint: 'Click anywhere to stamp a doodle sparkle.' },
];

const CLASSIC_PALETTE: string[] = [
  '#000000', '#808080', '#800000', '#808000', '#008000', '#008080', '#000080',
  '#800080', '#808040', '#004040', '#0080ff', '#004080', '#4000ff', '#804000',
  '#ffffff', '#c0c0c0', '#ff0000', '#ffff00', '#00ff00', '#00ffff', '#0000ff',
  '#ff00ff', '#ffff80', '#00ff80', '#80ffff', '#8080ff', '#ff0080', '#ff8040',
];

const PASTEL_PALETTE: string[] = [
  '#0f172a', '#64748b', '#e11d48', '#d97706', '#16a34a', '#0d9488', '#2563eb',
  '#9333ea', '#ca8a04', '#0284c7', '#4f46e5', '#7c3aed', '#db2777', '#ea580c',
  '#ffffff', '#e2e8f0', '#fca5a5', '#fde047', '#86efac', '#99f6e4', '#93c5fd',
  '#d8b4fe', '#fef08a', '#bbf7d0', '#bae6fd', '#c7d2fe', '#fbcfe8', '#fed7aa',
];

const MENU_ITEMS: { key: MenuKey; label: string }[] = [
  { key: 'file', label: 'File' },
  { key: 'edit', label: 'Edit' },
  { key: 'view', label: 'View' },
  { key: 'image', label: 'Image' },
  { key: 'colors', label: 'Colors' },
  { key: 'help', label: 'Help' },
];

const MAX_HISTORY = 25;

function getStrokeWidth(tool: PaintToolId, size: SizeOption): number {
  const idx = size === 'small' ? 0 : size === 'medium' ? 1 : 2;
  if (tool === 'pencil') return 2;
  if (tool === 'brush') return [4, 9, 15][idx];
  if (tool === 'eraser') return [10, 18, 28][idx];
  if (tool === 'airbrush') return [10, 18, 26][idx];
  return [2, 4, 6][idx];
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => n.toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  const left = w >= 0 ? x : x + w;
  const top = h >= 0 ? y : y + h;
  const absW = Math.abs(w);
  const absH = Math.abs(h);

  ctx.beginPath();
  ctx.moveTo(left + radius, top);
  ctx.lineTo(left + absW - radius, top);
  ctx.quadraticCurveTo(left + absW, top, left + absW, top + radius);
  ctx.lineTo(left + absW, top + absH - radius);
  ctx.quadraticCurveTo(left + absW, top + absH, left + absW - radius, top + absH);
  ctx.lineTo(left + radius, top + absH);
  ctx.quadraticCurveTo(left, top + absH, left, top + absH - radius);
  ctx.lineTo(left, top + radius);
  ctx.quadraticCurveTo(left, top, left + radius, top);
  ctx.closePath();
}

function drawSparkleStamp(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string,
) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? radius : radius * 0.36;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function AboutUsWindow({
  onClose,
  onMinimize,
  isMinimized = false,
}: AboutUsWindowProps) {
  const [isMaximized, setIsMaximized] = useState(false);
  const [openMenu, setOpenMenu] = useState<MenuKey | null>(null);
  const [aboutModalOpen, setAboutModalOpen] = useState(false);

  const [activeTool, setActiveTool] = useState<PaintToolId>('pencil');
  const [toolSize, setToolSize] = useState<SizeOption>('medium');
  const [fgColor, setFgColor] = useState('#2563eb');
  const [bgColor] = useState('#ffffff');
  const [paletteMode, setPaletteMode] = useState<PaletteMode>('classic');

  const [showToolBox, setShowToolBox] = useState(true);
  const [showColorBox, setShowColorBox] = useState(true);
  const [showStatusBar, setShowStatusBar] = useState(true);
  const [isZoomed, setIsZoomed] = useState(false);

  const [coords, setCoords] = useState<{ x: number; y: number } | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [hoveredWhatId, setHoveredWhatId] = useState<string | null>(null);

  const [animSeed, setAnimSeed] = useState(0);
  const [showAllDoodles, setShowAllDoodles] = useState(false);
  const [hasSwitchedTool, setHasSwitchedTool] = useState(false);
  const [stageDone, setStageDone] = useState({
    header: false,
    who: false,
    mission: false,
    vision: false,
    what: false,
    values: false,
    footer: false,
  });
  const [visibleSections, setVisibleSections] = useState<Record<SectionKey, boolean>>({
    mission: false,
    vision: false,
    what: false,
    values: false,
    footer: false,
  });
  const [valueBurst, setValueBurst] = useState<{ id: string; key: number } | null>(null);
  const valueBurstTimerRef = useRef<number | undefined>(undefined);

  const [textInputPos, setTextInputPos] = useState<{ x: number; y: number } | null>(null);
  const [textDraft, setTextDraft] = useState('');
  const [historyMeta, setHistoryMeta] = useState({ canUndo: false, canRedo: false });

  const menubarRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textInputRef = useRef<HTMLInputElement>(null);

  const missionRef = useRef<HTMLElement>(null);
  const visionRef = useRef<HTMLElement>(null);
  const whatRef = useRef<HTMLElement>(null);
  const valuesRef = useRef<HTMLElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);

  const isDrawingRef = useRef(false);
  const startPointRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const latestPointRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragSnapshotRef = useRef<ImageData | null>(null);
  const sprayIntervalRef = useRef<number | undefined>(undefined);
  const noticeTimerRef = useRef<number | undefined>(undefined);

  const historyRef = useRef<ImageData[]>([]);
  const historyIdxRef = useRef(-1);

  const palette = paletteMode === 'classic' ? CLASSIC_PALETTE : PASTEL_PALETTE;
  const activeToolMeta = useMemo(
    () => TOOL_LIST.find((t) => t.id === activeTool) ?? TOOL_LIST[6],
    [activeTool],
  );

  const showNotice = useCallback((msg: string) => {
    setStatusNotice(msg);
    if (noticeTimerRef.current !== undefined) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setStatusNotice(null);
    }, 2400);
  }, []);

  const syncHistoryFlags = useCallback(() => {
    setHistoryMeta({
      canUndo: historyIdxRef.current > 0,
      canRedo: historyIdxRef.current < historyRef.current.length - 1,
    });
  }, []);

  const pushCanvasHistory = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || canvas.width === 0 || canvas.height === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const snap = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const trimmed = historyRef.current.slice(0, historyIdxRef.current + 1);
    trimmed.push(snap);
    if (trimmed.length > MAX_HISTORY) {
      trimmed.shift();
    }
    historyRef.current = trimmed;
    historyIdxRef.current = trimmed.length - 1;
    syncHistoryFlags();
  }, [syncHistoryFlags]);

  const handleUndo = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || historyIdxRef.current <= 0) return;

    historyIdxRef.current -= 1;
    const snap = historyRef.current[historyIdxRef.current];
    if (snap && snap.width === canvas.width && snap.height === canvas.height) {
      ctx.putImageData(snap, 0, 0);
    }
    syncHistoryFlags();
  }, [syncHistoryFlags]);

  const handleRedo = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || historyIdxRef.current >= historyRef.current.length - 1) return;

    historyIdxRef.current += 1;
    const snap = historyRef.current[historyIdxRef.current];
    if (snap && snap.width === canvas.width && snap.height === canvas.height) {
      ctx.putImageData(snap, 0, 0);
    }
    syncHistoryFlags();
  }, [syncHistoryFlags]);

  const handleClearDoodles = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pushCanvasHistory();
    showNotice('Cleared user doodles');
    setOpenMenu(null);
  }, [pushCanvasHistory, showNotice]);

  const handleInvertDoodles = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || canvas.width === 0 || canvas.height === 0) return;

    const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const { data } = img;
    let changed = false;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] > 0) {
        data[i] = 255 - data[i];
        data[i + 1] = 255 - data[i + 1];
        data[i + 2] = 255 - data[i + 2];
        changed = true;
      }
    }
    if (changed) {
      ctx.putImageData(img, 0, 0);
      pushCanvasHistory();
      showNotice('Inverted user doodles');
    } else {
      showNotice('Draw on the canvas first to invert!');
    }
    setOpenMenu(null);
  }, [pushCanvasHistory, showNotice]);

  const isFullyShown =
    showAllDoodles ||
    (stageDone.header &&
      stageDone.who &&
      stageDone.mission &&
      stageDone.vision &&
      stageDone.what &&
      stageDone.values &&
      stageDone.footer);

  const isCurrentlySketching = !isFullyShown;

  const triggerValueBurst = useCallback((id: string) => {
    setValueBurst({ id, key: Date.now() });
    if (valueBurstTimerRef.current !== undefined) {
      window.clearTimeout(valueBurstTimerRef.current);
    }
    valueBurstTimerRef.current = window.setTimeout(() => {
      setValueBurst(null);
    }, 700);
  }, []);

  const handleReplayDoodles = useCallback(() => {
    setOpenMenu(null);
    setShowAllDoodles(false);
    setStageDone({
      header: false,
      who: false,
      mission: false,
      vision: false,
      what: false,
      values: false,
      footer: false,
    });
    setVisibleSections({
      mission: false,
      vision: false,
      what: false,
      values: false,
      footer: false,
    });
    if (viewportRef.current) {
      viewportRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setAnimSeed((prev) => prev + 1);
    showNotice('Replaying live hand-drawing animation...');
  }, [showNotice]);

  const handleShowAllInstantly = useCallback(() => {
    setOpenMenu(null);
    setShowAllDoodles(true);
    setVisibleSections({
      mission: true,
      vision: true,
      what: true,
      values: true,
      footer: true,
    });
    setStageDone({
      header: true,
      who: true,
      mission: true,
      vision: true,
      what: true,
      values: true,
      footer: true,
    });
    showNotice('✓ All doodles revealed — pick a tool to draw!');
  }, [showNotice]);

  // Size drawing canvas cleanly to match the tall white sheet without losing strokes
  useEffect(() => {
    const sheet = sheetRef.current;
    const canvas = canvasRef.current;
    if (!sheet || !canvas) return;

    const syncCanvasSize = () => {
      const targetW = Math.max(1, sheet.clientWidth);
      const targetH = Math.max(1, sheet.clientHeight);
      if (canvas.width === targetW && canvas.height === targetH) return;

      let backup: HTMLCanvasElement | null = null;
      if (canvas.width > 0 && canvas.height > 0) {
        backup = document.createElement('canvas');
        backup.width = canvas.width;
        backup.height = canvas.height;
        backup.getContext('2d')?.drawImage(canvas, 0, 0);
      }

      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        if (backup) {
          ctx.drawImage(backup, 0, 0);
        }
        const initialSnap = ctx.getImageData(0, 0, targetW, targetH);
        historyRef.current = [initialSnap];
        historyIdxRef.current = 0;
        syncHistoryFlags();
      }
    };

    syncCanvasSize();
    const observer = new ResizeObserver(syncCanvasSize);
    observer.observe(sheet);
    return () => observer.disconnect();
  }, [syncHistoryFlags, isMinimized]);

  // IntersectionObserver for lower section SVG draw-in animations on scroll
  useEffect(() => {
    const root = viewportRef.current;
    if (!root || isMinimized) return;

    const entriesMap: { el: Element | null; key: SectionKey }[] = [
      { el: missionRef.current, key: 'mission' },
      { el: visionRef.current, key: 'vision' },
      { el: whatRef.current, key: 'what' },
      { el: valuesRef.current, key: 'values' },
      { el: footerRef.current, key: 'footer' },
    ];

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const match = entriesMap.find((item) => item.el === entry.target);
          if (match) {
            setVisibleSections((prev) =>
              prev[match.key] ? prev : { ...prev, [match.key]: true },
            );
          }
        });
      },
      { root, threshold: 0.12 },
    );

    entriesMap.forEach((item) => {
      if (item.el) observer.observe(item.el);
    });

    return () => observer.disconnect();
  }, [animSeed, isMinimized]);

  // Clean up timers on unmount (ephemeral session only)
  useEffect(() => {
    return () => {
      if (sprayIntervalRef.current !== undefined) {
        window.clearInterval(sprayIntervalRef.current);
      }
      if (noticeTimerRef.current !== undefined) {
        window.clearTimeout(noticeTimerRef.current);
      }
      if (valueBurstTimerRef.current !== undefined) {
        window.clearTimeout(valueBurstTimerRef.current);
      }
    };
  }, []);

  // Outside click closes open menu dropdown
  useEffect(() => {
    if (!openMenu) return;

    const handleOutside = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (target && menubarRef.current && !menubarRef.current.contains(target)) {
        setOpenMenu(null);
      }
    };

    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [openMenu]);

  // Keyboard shortcuts (Ctrl+Z, Ctrl+Y, Escape)
  useEffect(() => {
    if (isMinimized) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
        if (!textInputPos) {
          event.preventDefault();
          handleUndo();
        }
        return;
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'y') {
        if (!textInputPos) {
          event.preventDefault();
          handleRedo();
        }
        return;
      }
      if (event.key === 'Escape') {
        if (textInputPos) {
          setTextInputPos(null);
          setTextDraft('');
        } else if (aboutModalOpen) {
          setAboutModalOpen(false);
        } else if (openMenu !== null) {
          setOpenMenu(null);
        } else {
          onClose();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isMinimized, textInputPos, aboutModalOpen, openMenu, onClose, handleUndo, handleRedo]);

  useEffect(() => {
    if (textInputPos) {
      textInputRef.current?.focus();
    }
  }, [textInputPos]);

  const stopSpray = useCallback(() => {
    if (sprayIntervalRef.current !== undefined) {
      window.clearInterval(sprayIntervalRef.current);
      sprayIntervalRef.current = undefined;
    }
  }, []);

  const getCanvasPoint = useCallback((e: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / Math.max(1, rect.width);
    const scaleY = canvas.height / Math.max(1, rect.height);
    return {
      x: Math.round((e.clientX - rect.left) * scaleX),
      y: Math.round((e.clientY - rect.top) * scaleY),
    };
  }, []);

  const sprayAtPoint = useCallback(
    (x: number, y: number) => {
      const ctx = canvasRef.current?.getContext('2d');
      if (!ctx) return;
      const radius = getStrokeWidth('airbrush', toolSize);
      ctx.fillStyle = fgColor;
      for (let i = 0; i < 18; i++) {
        const angle = Math.random() * Math.PI * 2;
        const dist = Math.random() * radius;
        const dx = x + Math.cos(angle) * dist;
        const dy = y + Math.sin(angle) * dist;
        ctx.fillRect(dx, dy, 1.8, 1.8);
      }
    },
    [fgColor, toolSize],
  );

  const commitTextNote = useCallback(() => {
    if (!textInputPos) return;
    const value = textDraft.trim();
    if (value) {
      const ctx = canvasRef.current?.getContext('2d');
      if (ctx) {
        ctx.save();
        ctx.fillStyle = fgColor;
        ctx.font = '500 14px "IBM Plex Mono", "Courier New", monospace';
        ctx.textBaseline = 'top';
        ctx.fillText(value, textInputPos.x, textInputPos.y);
        ctx.restore();
        pushCanvasHistory();
      }
    }
    setTextInputPos(null);
    setTextDraft('');
  }, [textInputPos, textDraft, fgColor, pushCanvasHistory]);

  const handleCanvasPointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return;
    setOpenMenu(null);

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    if (textInputPos) {
      commitTextNote();
      return;
    }

    const pt = getCanvasPoint(e);
    startPointRef.current = pt;
    latestPointRef.current = pt;

    // Trigger Value pill sparkle burst if user clicks over a value pill
    const elementsUnder = document.elementsFromPoint(e.clientX, e.clientY);
    const valueCard = elementsUnder.find(
      (el) => el instanceof HTMLElement && el.dataset.valueId !== undefined,
    ) as HTMLElement | undefined;
    if (valueCard?.dataset.valueId) {
      triggerValueBurst(valueCard.dataset.valueId);
    }

    if (activeTool === 'magnifier') {
      setIsZoomed((prev) => !prev);
      return;
    }

    if (activeTool === 'eyedropper') {
      const pixel = ctx.getImageData(
        Math.min(canvas.width - 1, Math.max(0, pt.x)),
        Math.min(canvas.height - 1, Math.max(0, pt.y)),
        1,
        1,
      ).data;
      if (pixel[3] > 20) {
        const picked = rgbToHex(pixel[0], pixel[1], pixel[2]);
        setFgColor(picked);
        showNotice(`Picked ${picked}`);
      } else {
        showNotice('Click a drawn stroke or color swatch to pick color');
      }
      return;
    }

    if (activeTool === 'text') {
      setTextInputPos(pt);
      setTextDraft('');
      return;
    }

    if (activeTool === 'fill') {
      ctx.save();
      ctx.globalAlpha = 0.14;
      ctx.fillStyle = fgColor;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 76, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.3;
      for (let i = 0; i < 16; i++) {
        const angle = Math.random() * Math.PI * 2;
        const r = 20 + Math.random() * 68;
        ctx.beginPath();
        ctx.arc(pt.x + Math.cos(angle) * r, pt.y + Math.sin(angle) * r, 2 + Math.random() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      pushCanvasHistory();
      return;
    }

    if (activeTool === 'sparkle') {
      drawSparkleStamp(ctx, pt.x, pt.y, getStrokeWidth('brush', toolSize) + 8, fgColor);
      pushCanvasHistory();
      return;
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;

    if (activeTool === 'airbrush') {
      sprayAtPoint(pt.x, pt.y);
      stopSpray();
      sprayIntervalRef.current = window.setInterval(() => {
        sprayAtPoint(latestPointRef.current.x, latestPointRef.current.y);
      }, 35);
      return;
    }

    if (activeTool === 'pencil' || activeTool === 'brush' || activeTool === 'eraser') {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y);
      ctx.lineCap = activeTool === 'pencil' ? 'square' : 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = getStrokeWidth(activeTool, toolSize);
      if (activeTool === 'eraser') {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.strokeStyle = 'rgba(0,0,0,1)';
      } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = fgColor;
      }
      ctx.lineTo(pt.x + 0.1, pt.y + 0.1);
      ctx.stroke();
      ctx.restore();
      return;
    }

    // Shape tools: save snapshot for live drag preview
    dragSnapshotRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height);
  };

  const handleCanvasPointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const pt = getCanvasPoint(e);
    setCoords(pt);
    latestPointRef.current = pt;

    // Detect What We Do hover cards underneath the transparent canvas layer
    if (!isDrawingRef.current) {
      const elements = document.elementsFromPoint(e.clientX, e.clientY);
      const card = elements.find(
        (el) => el instanceof HTMLElement && el.dataset.whatId !== undefined,
      ) as HTMLElement | undefined;
      const nextId = card?.dataset.whatId ?? null;
      setHoveredWhatId((prev) => (prev === nextId ? prev : nextId));
      return;
    }

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    if (activeTool === 'airbrush') {
      return;
    }

    if (activeTool === 'pencil' || activeTool === 'brush' || activeTool === 'eraser') {
      ctx.save();
      ctx.lineCap = activeTool === 'pencil' ? 'square' : 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = getStrokeWidth(activeTool, toolSize);
      if (activeTool === 'eraser') {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.strokeStyle = 'rgba(0,0,0,1)';
      } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = fgColor;
      }
      ctx.beginPath();
      ctx.moveTo(startPointRef.current.x, startPointRef.current.y);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
      ctx.restore();
      startPointRef.current = pt;
      return;
    }

    // Shape live preview
    if (dragSnapshotRef.current) {
      ctx.putImageData(dragSnapshotRef.current, 0, 0);
      const sx = startPointRef.current.x;
      const sy = startPointRef.current.y;
      const w = pt.x - sx;
      const h = pt.y - sy;

      ctx.save();
      ctx.strokeStyle = fgColor;
      ctx.lineWidth = getStrokeWidth(activeTool, toolSize);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (activeTool === 'line') {
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(pt.x, pt.y);
        ctx.stroke();
      } else if (activeTool === 'curve') {
        const mx = (sx + pt.x) / 2;
        const my = (sy + pt.y) / 2;
        const cpx = mx - h * 0.35;
        const cpy = my + w * 0.35;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(cpx, cpy, pt.x, pt.y);
        ctx.stroke();
      } else if (activeTool === 'rectangle') {
        ctx.strokeRect(sx, sy, w, h);
      } else if (activeTool === 'roundedRect') {
        drawRoundedRectPath(ctx, sx, sy, w, h, 14);
        ctx.stroke();
      } else if (activeTool === 'ellipse') {
        ctx.beginPath();
        ctx.ellipse(
          sx + w / 2,
          sy + h / 2,
          Math.max(1, Math.abs(w) / 2),
          Math.max(1, Math.abs(h) / 2),
          0,
          0,
          Math.PI * 2,
        );
        ctx.stroke();
      }
      ctx.restore();
    }
  };

  const finishDrawing = (e?: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    stopSpray();
    dragSnapshotRef.current = null;
    if (e && e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    pushCanvasHistory();
  };

  // Build composite PNG of the About Us sheet + user's ephemeral canvas doodles
  const renderCompositeSnapshot = useCallback(async (): Promise<string | null> => {
    const sheet = sheetRef.current;
    const content = contentRef.current;
    const drawCanvas = canvasRef.current;
    if (!sheet || !content || !drawCanvas) return null;

    const sheetRect = sheet.getBoundingClientRect();
    const width = Math.max(1, Math.round(sheet.clientWidth));
    const height = Math.max(1, Math.round(sheet.clientHeight));

    const out = document.createElement('canvas');
    out.width = width;
    out.height = height;
    const ctx = out.getContext('2d');
    if (!ctx) return null;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    const scaleX = width / Math.max(1, sheetRect.width);
    const scaleY = height / Math.max(1, sheetRect.height);

    // Draw any raster doodle images (e.g. mlsc-doodle-logo.png)
    const imgs = Array.from(content.querySelectorAll('img'));
    imgs.forEach((imgEl) => {
      if (!imgEl.complete || imgEl.naturalWidth === 0) return;
      const rect = imgEl.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.drawImage(
        imgEl,
        (rect.left - sheetRect.left) * scaleX,
        (rect.top - sheetRect.top) * scaleY,
        rect.width * scaleX,
        rect.height * scaleY,
      );
      ctx.restore();
    });

    // Draw all SVG doodles at their exact positions (excluding defs and live pencil cursor)
    const svgs = Array.from(content.querySelectorAll('svg')).filter(
      (svg) =>
        !svg.classList.contains('mlsc-about-live-pencil') &&
        !svg.classList.contains('mlsc-about-svg-defs'),
    );
    const defsMarkup = sheet.querySelector('.mlsc-about-svg-defs defs')?.outerHTML ?? '';
    await Promise.all(
      svgs.map(
        (svg) =>
          new Promise<void>((resolve) => {
            const rect = svg.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) {
              resolve();
              return;
            }
            const clone = svg.cloneNode(true) as SVGSVGElement;
            clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
            clone.setAttribute('width', `${rect.width * scaleX}`);
            clone.setAttribute('height', `${rect.height * scaleY}`);
            if (defsMarkup) {
              clone.insertAdjacentHTML('afterbegin', defsMarkup);
            }
            // Ensure animated paths & marker fills are fully visible in exported snapshot
            clone.querySelectorAll<SVGElement>('[data-sketch-stroke="true"]').forEach((pathEl) => {
              pathEl.style.strokeDashoffset = '0';
            });
            clone.querySelectorAll<SVGElement>('[data-sketch-fill="true"]').forEach((fillEl) => {
              fillEl.style.opacity = '1';
            });

            const serialized = new XMLSerializer().serializeToString(clone);
            const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const img = new Image();
            img.onload = () => {
              ctx.drawImage(
                img,
                (rect.left - sheetRect.left) * scaleX,
                (rect.top - sheetRect.top) * scaleY,
                rect.width * scaleX,
                rect.height * scaleY,
              );
              URL.revokeObjectURL(url);
              resolve();
            };
            img.onerror = () => {
              URL.revokeObjectURL(url);
              resolve();
            };
            img.src = url;
          }),
      ),
    );

    // Draw text elements cleanly using computed font & line wrapping
    const textEls = Array.from(
      content.querySelectorAll<HTMLElement>(
        '.mlsc-about-hero-title, .mlsc-about-section-heading, .mlsc-about-body-text, .mlsc-about-what-label, .mlsc-about-value-label',
      ),
    );

    textEls.forEach((el) => {
      const style = window.getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      const x = (rect.left - sheetRect.left) * scaleX;
      const y = (rect.top - sheetRect.top) * scaleY;
      const maxW = rect.width * scaleX;
      const fontSizePx = parseFloat(style.fontSize) || 14;
      const lineHeightPx = parseFloat(style.lineHeight) || fontSizePx * 1.4;

      ctx.save();
      ctx.fillStyle = style.color || '#0f172a';
      ctx.font = `${style.fontWeight} ${fontSizePx}px ${style.fontFamily}`;
      ctx.textBaseline = 'top';

      const words = (el.innerText || '').split(/\s+/).filter(Boolean);
      const lines: string[] = [];
      let currentLine = '';

      // Preserve explicit newlines in hero title ("ABOUT\nMLSC")
      const paragraphs = (el.innerText || '').split('\n');
      if (paragraphs.length > 1) {
        paragraphs.forEach((p) => lines.push(p));
      } else {
        words.forEach((word) => {
          const test = currentLine ? `${currentLine} ${word}` : word;
          if (ctx.measureText(test).width > maxW + 4 && currentLine) {
            lines.push(currentLine);
            currentLine = word;
          } else {
            currentLine = test;
          }
        });
        if (currentLine) lines.push(currentLine);
      }

      const isCentered = style.textAlign === 'center';
      lines.forEach((line, idx) => {
        const lx = isCentered ? x + (maxW - ctx.measureText(line).width) / 2 : x;
        ctx.fillText(line, lx, y + idx * lineHeightPx);
      });
      ctx.restore();
    });

    // Composite user's ephemeral doodles on top
    ctx.drawImage(drawCanvas, 0, 0);
    return out.toDataURL('image/png');
  }, []);

  const handleSaveSnapshot = useCallback(async () => {
    setOpenMenu(null);
    const dataUrl = await renderCompositeSnapshot();
    if (!dataUrl) {
      showNotice('Unable to generate PNG snapshot');
      return;
    }
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = 'About_Us_Snapshot.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showNotice('Saved About_Us_Snapshot.png');
  }, [renderCompositeSnapshot, showNotice]);

  const handlePrintCanvas = useCallback(async () => {
    setOpenMenu(null);
    const dataUrl = await renderCompositeSnapshot();
    if (!dataUrl) {
      window.print();
      return;
    }
    const popup = window.open('', '_blank', 'width=860,height=920');
    if (!popup) {
      window.print();
      return;
    }
    popup.document.write(
      `<!doctype html><html><head><title>About_Us.bmp - Print</title><style>body{margin:0;display:flex;justify-content:center;padding:24px;background:#fff;}img{max-width:100%;height:auto;border:1px solid #cbd5e1;}</style></head><body><img src="${dataUrl}" alt="About Us Paint Canvas"/></body></html>`,
    );
    popup.document.close();
    popup.focus();
    popup.setTimeout(() => {
      popup.print();
    }, 250);
  }, [renderCompositeSnapshot]);

  const handleTextKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commitTextNote();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      setTextInputPos(null);
      setTextDraft('');
    }
  };

  const isPassThruTool = activeTool === 'select' || activeTool === 'freeSelect';
  const canvasCursorClass = isPassThruTool
    ? ' mlsc-about-canvas-passthru'
    : activeTool === 'text'
      ? ' mlsc-about-cursor-text'
      : activeTool === 'magnifier'
        ? ' mlsc-about-cursor-zoom'
        : ' mlsc-about-cursor-crosshair';

  const renderWhatWeDoIcon = (id: string) => {
    switch (id) {
      case 'workshops':
        return <MiniLaptopDoodle className="mlsc-about-mini-doodle" />;
      case 'hackathons':
        return <MiniTrophyDoodle className="mlsc-about-mini-doodle" />;
      case 'projects':
        return <MiniCodeWindowDoodle className="mlsc-about-mini-doodle" />;
      default:
        return <MiniNetworkingDoodle className="mlsc-about-mini-doodle" />;
    }
  };

  return (
    <div
      className={`mlsc-about-layer${isMinimized ? ' mlsc-about-hidden' : ''}`}
      onClick={(e) => e.stopPropagation()}
    >
      <section
        className={`mlsc-about-window${isMaximized ? ' mlsc-about-maximized' : ''}`}
        role="dialog"
        aria-label={aboutData.windowTitle}
      >
        <header className="mlsc-about-titlebar">
          <div className="mlsc-about-title-left">
            <PaintAppIcon className="mlsc-about-app-icon" />
            <span className="mlsc-about-title">{aboutData.windowTitle}</span>
          </div>

          <div className="mlsc-about-controls">
            <button
              type="button"
              className="mlsc-about-btn"
              aria-label="Minimize window"
              onClick={onMinimize ?? onClose}
            >
              _
            </button>
            <button
              type="button"
              className="mlsc-about-btn"
              aria-label={isMaximized ? 'Restore window' : 'Maximize window'}
              onClick={() => setIsMaximized((prev) => !prev)}
            >
              □
            </button>
            <button
              type="button"
              className="mlsc-about-btn mlsc-about-btn-close"
              aria-label="Close window"
              onClick={onClose}
            >
              X
            </button>
          </div>
        </header>

        {/* Menu Bar */}
        <div
          ref={menubarRef}
          className="mlsc-about-menubar"
          role="menubar"
          aria-label="Paint menu"
        >
          <div className="mlsc-about-menu-list">
            {MENU_ITEMS.map(({ key, label }) => {
              const isOpen = openMenu === key;
              return (
                <div key={key} className="mlsc-about-menu-group">
                  <button
                    type="button"
                    role="menuitem"
                    aria-haspopup="true"
                    aria-expanded={isOpen}
                    className={`mlsc-about-menu-item${isOpen ? ' mlsc-about-menu-active' : ''}`}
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
                    <div className="mlsc-about-dropdown" role="menu">
                      <button
                        type="button"
                        role="menuitem"
                        className="mlsc-about-dropdown-item"
                        onClick={handleClearDoodles}
                      >
                        <span>New (Clear My Doodles)</span>
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="mlsc-about-dropdown-item"
                        onClick={() => {
                          void handleSaveSnapshot();
                        }}
                      >
                        <span>Save Snapshot (.png)</span>
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="mlsc-about-dropdown-item"
                        onClick={() => {
                          void handlePrintCanvas();
                        }}
                      >
                        <span>Print Canvas...</span>
                      </button>
                      <div className="mlsc-about-dropdown-divider" />
                      <button
                        type="button"
                        role="menuitem"
                        className="mlsc-about-dropdown-item"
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
                    <div className="mlsc-about-dropdown" role="menu">
                      <button
                        type="button"
                        role="menuitem"
                        className="mlsc-about-dropdown-item"
                        disabled={!historyMeta.canUndo}
                        onClick={() => {
                          handleUndo();
                          setOpenMenu(null);
                        }}
                      >
                        <span>Undo</span>
                        <span className="mlsc-about-dropdown-shortcut">Ctrl+Z</span>
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="mlsc-about-dropdown-item"
                        disabled={!historyMeta.canRedo}
                        onClick={() => {
                          handleRedo();
                          setOpenMenu(null);
                        }}
                      >
                        <span>Redo</span>
                        <span className="mlsc-about-dropdown-shortcut">Ctrl+Y</span>
                      </button>
                      <div className="mlsc-about-dropdown-divider" />
                      <button
                        type="button"
                        role="menuitem"
                        className="mlsc-about-dropdown-item"
                        onClick={handleClearDoodles}
                      >
                        <span>Clear My Doodles</span>
                      </button>
                    </div>
                  )}

                  {isOpen && key === 'view' && (
                    <div className="mlsc-about-dropdown" role="menu">
                      <button
                        type="button"
                        role="menuitemcheckbox"
                        aria-checked={showToolBox}
                        className="mlsc-about-dropdown-item"
                        onClick={() => {
                          setShowToolBox((prev) => !prev);
                          setOpenMenu(null);
                        }}
                      >
                        {showToolBox && (
                          <span className="mlsc-about-dropdown-check" aria-hidden="true">
                            ✓
                          </span>
                        )}
                        <span>Tool Box</span>
                      </button>
                      <button
                        type="button"
                        role="menuitemcheckbox"
                        aria-checked={showColorBox}
                        className="mlsc-about-dropdown-item"
                        onClick={() => {
                          setShowColorBox((prev) => !prev);
                          setOpenMenu(null);
                        }}
                      >
                        {showColorBox && (
                          <span className="mlsc-about-dropdown-check" aria-hidden="true">
                            ✓
                          </span>
                        )}
                        <span>Color Box</span>
                      </button>
                      <button
                        type="button"
                        role="menuitemcheckbox"
                        aria-checked={showStatusBar}
                        className="mlsc-about-dropdown-item"
                        onClick={() => {
                          setShowStatusBar((prev) => !prev);
                          setOpenMenu(null);
                        }}
                      >
                        {showStatusBar && (
                          <span className="mlsc-about-dropdown-check" aria-hidden="true">
                            ✓
                          </span>
                        )}
                        <span>Status Bar</span>
                      </button>
                      <div className="mlsc-about-dropdown-divider" />
                      <button
                        type="button"
                        role="menuitemcheckbox"
                        aria-checked={isZoomed}
                        className="mlsc-about-dropdown-item"
                        onClick={() => {
                          setIsZoomed((prev) => !prev);
                          setOpenMenu(null);
                        }}
                      >
                        {isZoomed && (
                          <span className="mlsc-about-dropdown-check" aria-hidden="true">
                            ✓
                          </span>
                        )}
                        <span>Zoom {isZoomed ? '115%' : '100%'}</span>
                      </button>
                    </div>
                  )}

                  {isOpen && key === 'image' && (
                    <div className="mlsc-about-dropdown" role="menu">
                      <button
                        type="button"
                        role="menuitem"
                        className="mlsc-about-dropdown-item"
                        onClick={handleReplayDoodles}
                      >
                        <span>Replay Drawing</span>
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="mlsc-about-dropdown-item"
                        disabled={isFullyShown}
                        onClick={handleShowAllInstantly}
                      >
                        <span>Show All Instantly</span>
                      </button>
                      <div className="mlsc-about-dropdown-divider" />
                      <button
                        type="button"
                        role="menuitem"
                        className="mlsc-about-dropdown-item"
                        onClick={handleInvertDoodles}
                      >
                        <span>Invert My Doodles</span>
                      </button>
                      <div className="mlsc-about-dropdown-divider" />
                      <button
                        type="button"
                        role="menuitem"
                        className="mlsc-about-dropdown-item"
                        onClick={handleClearDoodles}
                      >
                        <span>Clear My Doodles</span>
                      </button>
                    </div>
                  )}

                  {isOpen && key === 'colors' && (
                    <div className="mlsc-about-dropdown" role="menu">
                      <button
                        type="button"
                        role="menuitemradio"
                        aria-checked={paletteMode === 'classic'}
                        className="mlsc-about-dropdown-item"
                        onClick={() => {
                          setPaletteMode('classic');
                          setOpenMenu(null);
                        }}
                      >
                        {paletteMode === 'classic' && (
                          <span className="mlsc-about-dropdown-check" aria-hidden="true">
                            ✓
                          </span>
                        )}
                        <span>Classic XP Palette</span>
                      </button>
                      <button
                        type="button"
                        role="menuitemradio"
                        aria-checked={paletteMode === 'pastel'}
                        className="mlsc-about-dropdown-item"
                        onClick={() => {
                          setPaletteMode('pastel');
                          setOpenMenu(null);
                        }}
                      >
                        {paletteMode === 'pastel' && (
                          <span className="mlsc-about-dropdown-check" aria-hidden="true">
                            ✓
                          </span>
                        )}
                        <span>Pastel Palette</span>
                      </button>
                    </div>
                  )}

                  {isOpen && key === 'help' && (
                    <div className="mlsc-about-dropdown" role="menu">
                      <button
                        type="button"
                        role="menuitem"
                        className="mlsc-about-dropdown-item"
                        onClick={() => {
                          setOpenMenu(null);
                          setAboutModalOpen(true);
                        }}
                      >
                        <span>About Paint</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mlsc-about-quick-actions">
            <button
              type="button"
              className="mlsc-about-quick-btn"
              disabled={!historyMeta.canUndo}
              onClick={handleUndo}
              title="Undo (Ctrl+Z)"
            >
              ↶ Undo
            </button>
            <button
              type="button"
              className="mlsc-about-quick-btn"
              onClick={handleClearDoodles}
              title="Clear your temporary doodles"
            >
              Clear
            </button>
            <button
              type="button"
              className="mlsc-about-quick-btn"
              onClick={handleReplayDoodles}
              title="Replay live hand-drawing animation"
            >
              ↺ Replay
            </button>
            <button
              type="button"
              className="mlsc-about-quick-btn"
              disabled={isFullyShown}
              onClick={handleShowAllInstantly}
              title="Stop animation and display everything immediately"
            >
              ⏭ Show All
            </button>
          </div>
        </div>

        {/* Main Paint Workspace */}
        <div className="mlsc-about-workspace">
          {showToolBox && (
            <aside className="mlsc-about-toolbox" aria-label="Paint tools">
              <div className="mlsc-about-tool-grid">
                {TOOL_LIST.map((tool) => {
                  const selected = activeTool === tool.id;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      className={`mlsc-about-tool-btn${selected ? ' mlsc-about-tool-selected' : ''}`}
                      title={tool.label}
                      aria-label={tool.label}
                      aria-pressed={selected}
                      onClick={() => {
                        if (textInputPos) commitTextNote();
                        setActiveTool(tool.id);
                        setHasSwitchedTool(true);
                      }}
                    >
                      <PaintToolIcon tool={tool.id} />
                    </button>
                  );
                })}
              </div>

              {/* Tool Size Options Box */}
              <div className="mlsc-about-tool-options" aria-label="Tool size">
                {(
                  [
                    ['small', 4],
                    ['medium', 7],
                    ['large', 11],
                  ] as const
                ).map(([sizeKey, dotSize]) => (
                  <button
                    key={sizeKey}
                    type="button"
                    className={`mlsc-about-size-btn${toolSize === sizeKey ? ' mlsc-about-size-selected' : ''}`}
                    aria-label={`${sizeKey} stroke size`}
                    aria-pressed={toolSize === sizeKey}
                    onClick={() => setToolSize(sizeKey)}
                  >
                    <span
                      className="mlsc-about-size-dot"
                      style={{ width: dotSize, height: dotSize }}
                    />
                  </button>
                ))}
              </div>
            </aside>
          )}

          {/* Tall Scrollable Paint Canvas Viewport */}
          <div
            ref={viewportRef}
            className="mlsc-about-viewport"
            onClick={() => setOpenMenu(null)}
          >
            <div className={`mlsc-about-sheet-stage${isZoomed ? ' mlsc-about-zoomed' : ''}`}>
              <div ref={sheetRef} className="mlsc-about-sheet">
                <SketchySvgDefs />
                {/* Underlying About Us Content + Hand-Drawn SVG Doodles */}
                <div ref={contentRef} key={animSeed} className="mlsc-about-content">
                  {/* 1. Header */}
                  <header className="mlsc-about-header">
                    <HeaderDoodleLogo
                      orgLabel={aboutData.header.orgLabel}
                      clubBadge={aboutData.header.clubBadge}
                      showAll={showAllDoodles}
                      replayKey={animSeed}
                      onComplete={() => setStageDone((prev) => ({ ...prev, header: true }))}
                    />
                    <LiveSketchWrapper
                      active
                      showAll={showAllDoodles}
                      replayKey={animSeed}
                      durationMs={1000}
                      delayMs={450}
                      showPencil={false}
                    >
                      <SlashDividerDoodle className="mlsc-about-slash-svg" />
                    </LiveSketchWrapper>
                    <div className="mlsc-about-title-block">
                      <LiveSketchWrapper
                        active
                        showAll={showAllDoodles}
                        replayKey={animSeed}
                        durationMs={1100}
                        delayMs={850}
                        showPencil={false}
                        className="mlsc-about-hero-sparkles-host"
                      >
                        <SparklesDoodle className="mlsc-about-hero-sparkles" variant="mixed" />
                      </LiveSketchWrapper>
                      <h1 className="mlsc-about-hero-title">
                        {aboutData.header.titleTop}
                        <br />
                        {aboutData.header.titleBottom}
                      </h1>
                      <LiveSketchWrapper
                        active
                        showAll={showAllDoodles}
                        replayKey={animSeed}
                        durationMs={1250}
                        delayMs={700}
                        showPencil={false}
                      >
                        <BlueUnderlineDoodle className="mlsc-about-underline-svg" />
                      </LiveSketchWrapper>
                    </div>
                  </header>

                  {/* 2. WHO WE ARE */}
                  <section className="mlsc-about-section">
                    <div className="mlsc-about-split-row">
                      <div className="mlsc-about-text-col">
                        <div className="mlsc-about-heading-wrap">
                          <div className="mlsc-about-heading-box">
                            <LiveSketchWrapper
                              active
                              showAll={showAllDoodles}
                              replayKey={animSeed}
                              durationMs={1300}
                              delayMs={600}
                              showPencil={false}
                              className="mlsc-about-highlight-host"
                            >
                              <BrushHighlightDoodle className="mlsc-about-highlight-svg" />
                            </LiveSketchWrapper>
                            <h2 className="mlsc-about-section-heading">
                              {aboutData.whoWeAre.heading}
                            </h2>
                          </div>
                          <LiveSketchWrapper
                            active
                            showAll={showAllDoodles}
                            replayKey={animSeed}
                            durationMs={950}
                            delayMs={1100}
                            showPencil={false}
                          >
                            <SparklesDoodle className="mlsc-about-heading-sparkles" variant="blue" />
                          </LiveSketchWrapper>
                        </div>

                        <p className="mlsc-about-body-text">{aboutData.whoWeAre.body}</p>
                      </div>

                      <LiveSketchWrapper
                        active={stageDone.header || showAllDoodles}
                        showAll={showAllDoodles}
                        replayKey={animSeed}
                        durationMs={2600}
                        delayMs={350}
                        onComplete={() => setStageDone((prev) => ({ ...prev, who: true }))}
                      >
                        <LaptopCodeDoodle className="mlsc-about-laptop-svg" />
                      </LiveSketchWrapper>
                    </div>
                  </section>

                  {/* Subtle Wavy Blue Brush Divider: Who We Are -> Our Mission */}
                  <div className="mlsc-about-wave-wrap">
                    <LiveSketchWrapper
                      active={stageDone.who || visibleSections.mission || showAllDoodles}
                      showAll={showAllDoodles}
                      replayKey={animSeed}
                      durationMs={1200}
                      showPencil={false}
                      className="mlsc-about-sketch-block"
                    >
                      <WaveDividerDoodle className="mlsc-about-wave-svg" variant="wave-right" />
                    </LiveSketchWrapper>
                  </div>

                  {/* 3. OUR MISSION */}
                  <section ref={missionRef} className="mlsc-about-section">
                    <div className="mlsc-about-split-row mlsc-about-split-row-reverse">
                      <div className="mlsc-about-text-col">
                        <div className="mlsc-about-heading-wrap">
                          <div className="mlsc-about-heading-box">
                            <LiveSketchWrapper
                              active={visibleSections.mission || showAllDoodles}
                              showAll={showAllDoodles}
                              replayKey={animSeed}
                              durationMs={1250}
                              showPencil={false}
                              className="mlsc-about-highlight-host"
                            >
                              <BrushHighlightDoodle className="mlsc-about-highlight-svg" />
                            </LiveSketchWrapper>
                            <h2 className="mlsc-about-section-heading">
                              {aboutData.ourMission.heading}
                            </h2>
                          </div>
                          <LiveSketchWrapper
                            active={visibleSections.mission || showAllDoodles}
                            showAll={showAllDoodles}
                            replayKey={animSeed}
                            durationMs={950}
                            delayMs={350}
                            showPencil={false}
                          >
                            <SparklesDoodle
                              className="mlsc-about-heading-sparkles"
                              variant="yellow"
                            />
                          </LiveSketchWrapper>
                        </div>

                        <p className="mlsc-about-body-text">{aboutData.ourMission.body}</p>
                      </div>

                      <LiveSketchWrapper
                        active={visibleSections.mission || showAllDoodles}
                        showAll={showAllDoodles}
                        replayKey={animSeed}
                        durationMs={2550}
                        delayMs={250}
                        onComplete={() => setStageDone((prev) => ({ ...prev, mission: true }))}
                      >
                        <RocketMissionDoodle className="mlsc-about-rocket-svg" />
                      </LiveSketchWrapper>
                    </div>
                  </section>

                  {/* Subtle Wavy Blue Brush Divider: Our Mission -> Our Vision */}
                  <div className="mlsc-about-wave-wrap">
                    <LiveSketchWrapper
                      active={stageDone.mission || visibleSections.vision || showAllDoodles}
                      showAll={showAllDoodles}
                      replayKey={animSeed}
                      durationMs={1200}
                      showPencil={false}
                      className="mlsc-about-sketch-block"
                    >
                      <WaveDividerDoodle className="mlsc-about-wave-svg" variant="wave-left" />
                    </LiveSketchWrapper>
                  </div>

                  {/* 4. OUR VISION */}
                  <section ref={visionRef} className="mlsc-about-section">
                    <div className="mlsc-about-split-row">
                      <div className="mlsc-about-text-col">
                        <div className="mlsc-about-heading-wrap">
                          <div className="mlsc-about-heading-box">
                            <LiveSketchWrapper
                              active={visibleSections.vision || showAllDoodles}
                              showAll={showAllDoodles}
                              replayKey={animSeed}
                              durationMs={1250}
                              showPencil={false}
                              className="mlsc-about-highlight-host"
                            >
                              <BrushHighlightDoodle className="mlsc-about-highlight-svg" />
                            </LiveSketchWrapper>
                            <h2 className="mlsc-about-section-heading">
                              {aboutData.ourVision.heading}
                            </h2>
                          </div>
                          <LiveSketchWrapper
                            active={visibleSections.vision || showAllDoodles}
                            showAll={showAllDoodles}
                            replayKey={animSeed}
                            durationMs={950}
                            delayMs={350}
                            showPencil={false}
                          >
                            <SparklesDoodle
                              className="mlsc-about-heading-sparkles"
                              variant="yellow"
                            />
                          </LiveSketchWrapper>
                        </div>

                        <p className="mlsc-about-body-text">{aboutData.ourVision.body}</p>
                      </div>

                      <LiveSketchWrapper
                        active={visibleSections.vision || showAllDoodles}
                        showAll={showAllDoodles}
                        replayKey={animSeed}
                        durationMs={2650}
                        delayMs={250}
                        onComplete={() => setStageDone((prev) => ({ ...prev, vision: true }))}
                      >
                        <TargetArrowDoodle className="mlsc-about-target-svg" />
                      </LiveSketchWrapper>
                    </div>
                  </section>

                  {/* Subtle Wavy Blue Brush Divider: Our Vision -> What We Do */}
                  <div className="mlsc-about-wave-wrap">
                    <LiveSketchWrapper
                      active={stageDone.vision || visibleSections.what || showAllDoodles}
                      showAll={showAllDoodles}
                      replayKey={animSeed}
                      durationMs={1200}
                      showPencil={false}
                      className="mlsc-about-sketch-block"
                    >
                      <WaveDividerDoodle className="mlsc-about-wave-svg" variant="wave-left" />
                    </LiveSketchWrapper>
                  </div>

                  {/* 5. WHAT WE DO */}
                  <section ref={whatRef} className="mlsc-about-section">
                    <div className="mlsc-about-heading-wrap mlsc-about-heading-center">
                      <div className="mlsc-about-heading-box">
                        <LiveSketchWrapper
                          active={visibleSections.what || showAllDoodles}
                          showAll={showAllDoodles}
                          replayKey={animSeed}
                          durationMs={1250}
                          showPencil={false}
                          className="mlsc-about-highlight-host"
                        >
                          <BrushHighlightDoodle className="mlsc-about-highlight-svg" />
                        </LiveSketchWrapper>
                        <h2 className="mlsc-about-section-heading">{aboutData.whatWeDo.heading}</h2>
                      </div>
                      <LiveSketchWrapper
                        active={visibleSections.what || showAllDoodles}
                        showAll={showAllDoodles}
                        replayKey={animSeed}
                        durationMs={950}
                        delayMs={300}
                        showPencil={false}
                      >
                        <SparklesDoodle className="mlsc-about-heading-sparkles" variant="yellow" />
                      </LiveSketchWrapper>
                    </div>

                    <div className="mlsc-about-what-row">
                      {aboutData.whatWeDo.items.map((item, idx) => {
                        const isHovered = hoveredWhatId === item.id;
                        return (
                          <div key={item.id} className="mlsc-about-what-item-wrap">
                            <div
                              data-what-id={item.id}
                              tabIndex={0}
                              className={`mlsc-about-what-card${isHovered ? ' mlsc-about-what-hovered' : ''}`}
                              onMouseEnter={() => setHoveredWhatId(item.id)}
                              onMouseLeave={() =>
                                setHoveredWhatId((prev) => (prev === item.id ? null : prev))
                              }
                              onFocus={() => setHoveredWhatId(item.id)}
                              onBlur={() =>
                                setHoveredWhatId((prev) => (prev === item.id ? null : prev))
                              }
                            >
                              <LiveSketchWrapper
                                active={visibleSections.what || showAllDoodles}
                                showAll={showAllDoodles}
                                replayKey={animSeed}
                                durationMs={2200}
                                delayMs={idx * 450}
                                onComplete={
                                  idx === aboutData.whatWeDo.items.length - 1
                                    ? () => setStageDone((prev) => ({ ...prev, what: true }))
                                    : undefined
                                }
                              >
                                {renderWhatWeDoIcon(item.id)}
                              </LiveSketchWrapper>
                              <span className="mlsc-about-what-label">{item.title}</span>

                              {isHovered && (
                                <div className="mlsc-about-xp-tooltip" role="tooltip">
                                  {item.description}
                                </div>
                              )}
                            </div>

                            {idx < aboutData.whatWeDo.items.length - 1 && (
                              <LiveSketchWrapper
                                active={visibleSections.what || showAllDoodles}
                                showAll={showAllDoodles}
                                replayKey={animSeed}
                                durationMs={850}
                                delayMs={idx * 350 + 250}
                                showPencil={false}
                              >
                                <VerticalDividerDoodle className="mlsc-about-vdivider-svg" />
                              </LiveSketchWrapper>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  {/* 6. OUR VALUES */}
                  <section ref={valuesRef} className="mlsc-about-section">
                    <div className="mlsc-about-heading-wrap mlsc-about-heading-center">
                      <LiveSketchWrapper
                        active={visibleSections.values || showAllDoodles}
                        showAll={showAllDoodles}
                        replayKey={animSeed}
                        durationMs={950}
                        showPencil={false}
                      >
                        <SparklesDoodle className="mlsc-about-heading-sparkles" variant="yellow" />
                      </LiveSketchWrapper>
                      <div className="mlsc-about-heading-box">
                        <LiveSketchWrapper
                          active={visibleSections.values || showAllDoodles}
                          showAll={showAllDoodles}
                          replayKey={animSeed}
                          durationMs={1250}
                          showPencil={false}
                          className="mlsc-about-highlight-host"
                        >
                          <BrushHighlightDoodle className="mlsc-about-highlight-svg" />
                        </LiveSketchWrapper>
                        <h2 className="mlsc-about-section-heading">
                          {aboutData.ourValues.heading}
                        </h2>
                      </div>
                    </div>

                    <div className="mlsc-about-values-row">
                      {aboutData.ourValues.items.map((val, idx) => {
                        const isBursting = valueBurst?.id === val.id;
                        return (
                          <button
                            key={val.id}
                            type="button"
                            data-value-id={val.id}
                            className="mlsc-about-value-pill"
                            onClick={() => triggerValueBurst(val.id)}
                            title={`Click for ${val.label} sparkle!`}
                          >
                            <LiveSketchWrapper
                              active={visibleSections.values || showAllDoodles}
                              showAll={showAllDoodles}
                              replayKey={animSeed}
                              durationMs={1200}
                              delayMs={idx * 250}
                              showPencil={false}
                              className="mlsc-about-value-blob-host"
                            >
                              <ValuePillDoodle color={val.color} className="mlsc-about-value-blob" />
                            </LiveSketchWrapper>
                            <LiveSketchWrapper
                              active={visibleSections.values || showAllDoodles}
                              showAll={showAllDoodles}
                              replayKey={animSeed}
                              durationMs={1050}
                              delayMs={idx * 250 + 180}
                              showPencil={false}
                              onComplete={
                                idx === aboutData.ourValues.items.length - 1
                                  ? () => setStageDone((prev) => ({ ...prev, values: true }))
                                  : undefined
                              }
                            >
                              <SketchStarDoodle className="mlsc-about-value-star" />
                            </LiveSketchWrapper>
                            <span className="mlsc-about-value-label">{val.label}</span>

                            {isBursting && (
                              <span
                                key={valueBurst.key}
                                className="mlsc-about-value-burst"
                                aria-hidden="true"
                              >
                                <span className="mlsc-about-burst-star mlsc-about-burst-1">✦</span>
                                <span className="mlsc-about-burst-star mlsc-about-burst-2">★</span>
                                <span className="mlsc-about-burst-star mlsc-about-burst-3">✦</span>
                                <span className="mlsc-about-burst-star mlsc-about-burst-4">★</span>
                                <span className="mlsc-about-burst-star mlsc-about-burst-5">✦</span>
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  {/* Bottom Corner Sketchy Pencil Accent */}
                  <div ref={footerRef} className="mlsc-about-footer-doodle">
                    <LiveSketchWrapper
                      active={visibleSections.footer || showAllDoodles}
                      showAll={showAllDoodles}
                      replayKey={animSeed}
                      durationMs={1400}
                      onComplete={() => setStageDone((prev) => ({ ...prev, footer: true }))}
                    >
                      <CornerPencilDoodle className="mlsc-about-corner-pencil" />
                    </LiveSketchWrapper>
                  </div>
                </div>

                {/* Ephemeral Transparent User Drawing Canvas */}
                <canvas
                  ref={canvasRef}
                  className={`mlsc-about-draw-canvas${canvasCursorClass}`}
                  onPointerDown={handleCanvasPointerDown}
                  onPointerMove={handleCanvasPointerMove}
                  onPointerUp={finishDrawing}
                  onPointerCancel={finishDrawing}
                  onPointerLeave={() => {
                    setCoords(null);
                    setHoveredWhatId(null);
                  }}
                />

                {/* Inline Temporary Text Input for Text (A) Tool */}
                {textInputPos && (
                  <input
                    ref={textInputRef}
                    type="text"
                    className="mlsc-about-text-input"
                    style={{
                      left: textInputPos.x,
                      top: textInputPos.y,
                      color: fgColor,
                    }}
                    value={textDraft}
                    placeholder="Type note + Enter"
                    onChange={(e) => setTextDraft(e.target.value)}
                    onBlur={commitTextNote}
                    onKeyDown={handleTextKeyDown}
                  />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom 2-Row MS Paint Color Palette */}
        {showColorBox && (
          <div className="mlsc-about-colorbox" aria-label="Color palette">
            <div
              className="mlsc-about-active-swatches"
              title={`Active color: ${fgColor}`}
            >
              <div
                className="mlsc-about-swatch-bg"
                style={{ backgroundColor: bgColor }}
              />
              <div
                className="mlsc-about-swatch-fg"
                style={{ backgroundColor: fgColor }}
              />
            </div>

            <div className="mlsc-about-palette-grid">
              {palette.map((color) => (
                <button
                  key={color}
                  type="button"
                  className={`mlsc-about-swatch${fgColor.toLowerCase() === color.toLowerCase() ? ' mlsc-about-swatch-selected' : ''}`}
                  style={{ backgroundColor: color }}
                  aria-label={`Select color ${color}`}
                  onClick={() => setFgColor(color)}
                />
              ))}
            </div>
          </div>
        )}

        {/* Classic Sunken Status Bar */}
        {showStatusBar && (
          <footer className="mlsc-about-statusbar">
            <div className="mlsc-about-status-panel mlsc-about-status-main">
              {statusNotice ??
                (hoveredWhatId
                  ? `💡 ${aboutData.whatWeDo.items.find((i) => i.id === hoveredWhatId)?.title}: ${aboutData.whatWeDo.items.find((i) => i.id === hoveredWhatId)?.description}`
                  : isCurrentlySketching
                    ? "✏️ Sketching About_Us.bmp... (Click 'Show All' to skip)"
                    : hasSwitchedTool
                      ? `${activeToolMeta.label}: ${activeToolMeta.hint}`
                      : '✓ Ready — pick a tool from the left to doodle on the canvas!')}
            </div>
            <div className="mlsc-about-status-panel mlsc-about-status-coords">
              {coords ? `${coords.x}, ${coords.y} px` : '0, 0 px'}
            </div>
          </footer>
        )}

        {/* Retro About Paint Dialog */}
        {aboutModalOpen && (
          <div
            className="mlsc-about-modal-backdrop"
            onClick={() => setAboutModalOpen(false)}
          >
            <div
              className="mlsc-about-modal"
              role="dialog"
              aria-label={aboutData.aboutDialog.title}
              onClick={(e) => e.stopPropagation()}
            >
              <header className="mlsc-about-titlebar">
                <div className="mlsc-about-title-left">
                  <PaintAppIcon className="mlsc-about-app-icon" />
                  <span className="mlsc-about-title">{aboutData.aboutDialog.title}</span>
                </div>
                <div className="mlsc-about-controls">
                  <button
                    type="button"
                    className="mlsc-about-btn mlsc-about-btn-close"
                    aria-label="Close About Paint"
                    onClick={() => setAboutModalOpen(false)}
                  >
                    X
                  </button>
                </div>
              </header>

              <div className="mlsc-about-modal-body">
                <div className="mlsc-about-modal-row">
                  <PaintAppIcon className="mlsc-about-modal-icon" />
                  <p className="mlsc-about-modal-copy">{aboutData.aboutDialog.message}</p>
                </div>
                <div className="mlsc-about-modal-actions">
                  <button
                    type="button"
                    className="mlsc-about-xp-btn"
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
