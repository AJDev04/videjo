import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import type Hls from "hls.js";
import { useT } from "../lib/i18n";

/**
 * Eigen videoplayer in VIDEJO-stijl (gele playknop, navy/cream tijdlijn).
 *
 * Twee mogelijke bronnen per video:
 *  - `file`:   een progressief bestand — het origineel in R2 (scherpst) of een
 *              gewone mp4-link.
 *  - `stream`: de Cloudflare Stream-basis-URL (…cloudflarestream.com/<uid>).
 *              Speelt via HLS en past zich aan de verbinding aan.
 *
 * Staan ze er allebei, dan kiest "Automatisch": op desktop met een degelijke
 * verbinding het origineel, op gsm / trage verbinding Stream. Hapert het
 * origineel toch, dan schakelt de player stil over naar Stream op dezelfde
 * seconde. Via het instellingen-menu kan de kijker zelf kiezen.
 *
 * Er wordt niets geladen tot iemand op play klikt (enkel de posterfoto), zodat
 * de pagina zelf even snel blijft.
 */

type Mode = "file" | "stream";
/** "auto", "original" of een vaste Stream-kwaliteit (bv. 720 = 720p). */
type Quality = "auto" | "original" | number;

interface Props {
  stream?: string;
  file?: string;
  title: string;
  /** In een carousel: false = slide is niet zichtbaar → pauzeren. */
  active?: boolean;
  /**
   * Alt-tekst van de posterfoto. De poster staat vóór het afspelen als echte
   * <img> over de video (zelfde uitsnede, dus geen zichtbaar verschil), zodat
   * Google Images hem indexeert; een `poster`-attribuut negeert Google.
   */
  posterAlt?: string;
}

/* ----------------------------------------------------------------- helpers */

/** "720p"-label van een rendition (ook juist voor staande video's). */
const labelOf = (w: number, h: number) => Math.min(w, h);

const uniqueDesc = (labels: number[]) =>
  [...new Set(labels.filter((n) => n > 0))].sort((a, b) => b - a);

/** Index van de hls.js-level met dit label, of -1 (= automatisch). */
const levelIndex = (hls: Hls, label: number) =>
  hls.levels.findIndex((l) => labelOf(l.width, l.height) === label);

const fmt = (s: number) => {
  const total = Number.isFinite(s) && s > 0 ? Math.floor(s) : 0;
  const m = Math.floor(total / 60);
  return `${m}:${String(total % 60).padStart(2, "0")}`;
};

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));

interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
  downlink?: number;
}
const connection = (): NetworkInformationLike | undefined =>
  (navigator as Navigator & { connection?: NetworkInformationLike }).connection;

const isSmallScreen = () => window.matchMedia("(max-width: 767px)").matches;

/** iPhone/iPad: native HLS gebruiken (fullscreen + batterij werken daar het best). */
const isAppleTouch = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

/** Liever de lichte Stream-versie dan het zware origineel? */
const prefersLight = () => {
  const c = connection();
  if (c?.saveData) return true;
  if (c?.effectiveType && /2g|3g/.test(c.effectiveType)) return true;
  // Chrome rondt `downlink` af op max. 10 Mbps; onder 5 is echt traag.
  if (typeof c?.downlink === "number" && c.downlink > 0 && c.downlink < 5) return true;
  return isSmallScreen();
};

/**
 * Eerste bandbreedte-schatting voor hls.js. Standaard gaat hls.js uit van
 * 0,5 Mbps en begint het dus wazig; wij starten hoog en zakken pas als nodig.
 */
const startEstimate = () => {
  const c = connection();
  if (c?.saveData) return 1_000_000;
  if (typeof c?.downlink === "number" && c.downlink > 0) {
    return c.downlink >= 10 ? 20_000_000 : c.downlink * 900_000;
  }
  return isSmallScreen() ? 5_000_000 : 20_000_000;
};

/* ------------------------------------------------------------------- icons */

const Svg = ({ children, filled = false }: { children: React.ReactNode; filled?: boolean }) => (
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    focusable="false"
    fill={filled ? "currentColor" : "none"}
    stroke={filled ? "none" : "currentColor"}
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {children}
  </svg>
);

const PlayIcon = () => (
  <Svg filled>
    <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z" />
  </Svg>
);
const PauseIcon = () => (
  <Svg filled>
    <rect x="6" y="4" width="4" height="16" rx="1.2" />
    <rect x="14" y="4" width="4" height="16" rx="1.2" />
  </Svg>
);
const SkipIcon = ({ forward }: { forward?: boolean }) => (
  <Svg>
    {forward ? (
      <>
        <path d="M20.5 12a8.5 8.5 0 1 1-2.6-6.1" />
        <path d="M20.5 3.5v4.5H16" />
      </>
    ) : (
      <>
        <path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1" />
        <path d="M3.5 3.5v4.5H8" />
      </>
    )}
    <text
      x="12"
      y="15.4"
      textAnchor="middle"
      fontSize="7.6"
      fontWeight="800"
      fill="currentColor"
      stroke="none"
      fontFamily="Outfit, sans-serif"
    >
      10
    </text>
  </Svg>
);
const VolumeIcon = ({ muted }: { muted: boolean }) => (
  <Svg>
    <path d="M11 5 6 9H3v6h3l5 4z" />
    {muted ? (
      <>
        <path d="m22 9-6 6" />
        <path d="m16 9 6 6" />
      </>
    ) : (
      <>
        <path d="M15.5 8.5a5 5 0 0 1 0 7" />
        <path d="M18.8 5.2a9.5 9.5 0 0 1 0 13.6" />
      </>
    )}
  </Svg>
);
const SettingsIcon = () => (
  <Svg>
    <path d="M4 7h10" />
    <path d="M18 7h2" />
    <circle cx="16" cy="7" r="2" />
    <path d="M4 17h2" />
    <path d="M10 17h10" />
    <circle cx="8" cy="17" r="2" />
  </Svg>
);
const FullscreenIcon = ({ exit }: { exit: boolean }) => (
  <Svg>
    {exit ? (
      <>
        <path d="M8 3v3a2 2 0 0 1-2 2H3" />
        <path d="M21 8h-3a2 2 0 0 1-2-2V3" />
        <path d="M3 16h3a2 2 0 0 1 2 2v3" />
        <path d="M16 21v-3a2 2 0 0 1 2-2h3" />
      </>
    ) : (
      <>
        <path d="M8 3H5a2 2 0 0 0-2 2v3" />
        <path d="M21 8V5a2 2 0 0 0-2-2h-3" />
        <path d="M3 16v3a2 2 0 0 0 2 2h3" />
        <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
      </>
    )}
  </Svg>
);
const CheckIcon = () => (
  <Svg>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </Svg>
);

/* ------------------------------------------------------------------- track */

interface TrackProps {
  className: string;
  value: number;
  buffered?: number;
  label: string;
  valueText: string;
  /** fraction 0..1; `done` = loslaten (pas dan echt spoelen). */
  onChange: (fraction: number, done: boolean) => void;
  /** Pijltjestoetsen: richting -1/1, `big` = PageUp/PageDown. */
  onStep: (dir: number, big: boolean) => void;
}

/** Sleepbare balk (tijdlijn en volume), bedienbaar met muis, touch en toetsen. */
function Track({ className, value, buffered, label, valueText, onChange, onStep }: TrackProps) {
  const ref = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const fractionAt = (clientX: number) => {
    const r = ref.current!.getBoundingClientRect();
    return clamp((clientX - r.left) / r.width);
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    ref.current!.setPointerCapture(e.pointerId);
    ref.current!.focus({ preventScroll: true });
    dragging.current = true;
    onChange(fractionAt(e.clientX), false);
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (dragging.current) onChange(fractionAt(e.clientX), false);
  };
  const end = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    dragging.current = false;
    onChange(fractionAt(e.clientX), true);
  };

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const dir: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 };
    let handled = true;
    if (e.key in dir) onStep(dir[e.key], false);
    else if (e.key === "PageUp") onStep(1, true);
    else if (e.key === "PageDown") onStep(-1, true);
    else if (e.key === "Home") onChange(0, true);
    else if (e.key === "End") onChange(1, true);
    else handled = false;
    if (handled) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const pct = `${clamp(value) * 100}%`;
  return (
    <div
      ref={ref}
      className={`vp-track ${className}`}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamp(value) * 100)}
      aria-valuetext={valueText}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={end}
      onPointerCancel={end}
      onKeyDown={onKeyDown}
    >
      <div className="vp-rail">
        {buffered !== undefined && (
          <div className="vp-buffered" style={{ width: `${clamp(buffered) * 100}%` }} />
        )}
        <div className="vp-fill" style={{ width: pct }} />
        <div className="vp-thumb" style={{ left: pct }} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ player */

export default function VidejoPlayer({ stream, file, title, active = true, posterAlt }: Props) {
  const t = useT().player;

  const rootRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const attachIdRef = useRef(0);
  const modeRef = useRef<Mode | null>(null);
  const qualityRef = useRef<Quality>("auto");
  const pendingRef = useRef<{ time: number; play: boolean } | null>(null);
  const stallTimerRef = useRef<number | undefined>(undefined);
  const stallTimesRef = useRef<number[]>([]);
  const seekingRef = useRef(false);
  const fellBackRef = useRef(false);
  const idleTimerRef = useRef<number | undefined>(undefined);
  /** Waren de knoppen zichtbaar op het moment van aantikken? (touch) */
  const wasVisibleRef = useRef(false);
  /** Is er sinds de laatste bronwissel al echt beeld geweest? */
  const hasPlayedRef = useRef(false);

  const [mode, setMode] = useState<Mode | null>(null);
  const [quality, setQuality] = useState<Quality>("auto");
  const [playing, setPlaying] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [recentActivity, setRecentActivity] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const [scrub, setScrub] = useState<number | null>(null);
  /** Beschikbare Stream-kwaliteiten (labels, hoog → laag). */
  const [levels, setLevels] = useState<number[]>([]);
  const [levelLabel, setLevelLabel] = useState<number | null>(null);
  const [error, setError] = useState(false);
  const [canVolume, setCanVolume] = useState(true);

  const hasFile = !!file;
  const hasStream = !!stream;
  const poster = stream ? `${stream}/thumbnails/thumbnail.jpg?time=1s&height=1080` : undefined;

  /* -------------------------------------------------------- bron koppelen */

  const autoMode = useCallback((): Mode => {
    if (hasFile && hasStream) return fellBackRef.current || prefersLight() ? "stream" : "file";
    return hasFile ? "file" : "stream";
  }, [hasFile, hasStream]);

  const clearStallTimer = () => {
    window.clearTimeout(stallTimerRef.current);
    stallTimerRef.current = undefined;
  };

  const detach = () => {
    clearStallTimer();
    hlsRef.current?.destroy();
    hlsRef.current = null;
    const v = videoRef.current;
    if (v && v.hasAttribute("src")) {
      v.removeAttribute("src");
      v.load();
    }
    setLevelLabel(null);
  };

  const attach = async (next: Mode, opts: { time?: number; play?: boolean; level?: number } = {}) => {
    const video = videoRef.current;
    if (!video) return;
    const id = ++attachIdRef.current;
    detach();
    modeRef.current = next;
    setMode(next);
    setError(false);
    pendingRef.current = { time: opts.time ?? 0, play: opts.play ?? true };
    stallTimesRef.current = [];
    hasPlayedRef.current = false;

    if (next === "file") {
      video.src = file!;
      return;
    }

    const url = `${stream}/manifest/video.m3u8`;
    const nativeHls = video.canPlayType("application/vnd.apple.mpegurl") !== "";
    if (isAppleTouch() && nativeHls) {
      video.src = url;
      return;
    }

    let HlsCtor: typeof Hls;
    try {
      HlsCtor = (await import("hls.js")).default;
    } catch {
      if (id !== attachIdRef.current) return;
      if (nativeHls) video.src = url;
      else setError(true);
      return;
    }
    if (id !== attachIdRef.current) return;
    if (!HlsCtor.isSupported()) {
      if (nativeHls) video.src = url;
      else setError(true);
      return;
    }

    const hls = new HlsCtor({
      capLevelToPlayerSize: true,
      testBandwidth: false,
      abrEwmaDefaultEstimate: startEstimate(),
      startPosition: opts.time && opts.time > 0 ? opts.time : -1,
    });
    hlsRef.current = hls;
    hls.on(HlsCtor.Events.MANIFEST_PARSED, () => {
      setLevels(uniqueDesc(hls.levels.map((l) => labelOf(l.width, l.height))));
      if (opts.level !== undefined) {
        const idx = levelIndex(hls, opts.level);
        if (idx >= 0) hls.currentLevel = idx;
      }
    });
    hls.on(HlsCtor.Events.LEVEL_SWITCHED, (_e, data) => {
      const l = hls.levels[data.level];
      setLevelLabel(l ? labelOf(l.width, l.height) : null);
    });
    let recovered = false;
    hls.on(HlsCtor.Events.ERROR, (_e, data) => {
      if (!data.fatal) return;
      if (data.type === HlsCtor.ErrorTypes.NETWORK_ERROR) hls.startLoad();
      else if (data.type === HlsCtor.ErrorTypes.MEDIA_ERROR && !recovered) {
        recovered = true;
        hls.recoverMediaError();
      } else setError(true);
    });
    hls.loadSource(url);
    hls.attachMedia(video);
  };

  /* ------------------------------------------- terugval origineel → Stream */

  const canFallBack = () =>
    modeRef.current === "file" && hasStream && qualityRef.current === "auto" && !fellBackRef.current;

  const fallBack = () => {
    if (!canFallBack()) return;
    fellBackRef.current = true;
    const v = videoRef.current;
    void attach("stream", { time: v?.currentTime ?? 0, play: true });
  };

  const armStall = (ms: number) => {
    clearStallTimer();
    stallTimerRef.current = window.setTimeout(fallBack, ms);
  };

  /* ---------------------------------------------------------- bediening */

  const start = () => {
    const q = qualityRef.current;
    const next: Mode = q === "original" ? "file" : typeof q === "number" ? "stream" : autoMode();
    void attach(next, { play: true, level: typeof q === "number" ? q : undefined });
    // Synchroon in de klik: zo telt het als gebruikersactie (Safari), ook al
    // komt de bron pas iets later binnen.
    videoRef.current?.play().catch(() => {});
    setBuffering(true);
    if (canFallBack()) armStall(4000);
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (!modeRef.current) return start();
    if (v.paused || v.ended) v.play().catch(() => {});
    else v.pause();
  };

  const seekTo = (seconds: number) => {
    const v = videoRef.current;
    if (!v || !modeRef.current || !Number.isFinite(v.duration)) return;
    v.currentTime = clamp(seconds, 0, v.duration);
    setTime(v.currentTime);
  };
  const seekBy = (delta: number) => seekTo((videoRef.current?.currentTime ?? 0) + delta);

  const setVol = (value: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.volume = clamp(value);
    v.muted = v.volume === 0;
  };
  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.muted || v.volume === 0) {
      v.muted = false;
      if (v.volume === 0) v.volume = 0.6;
    } else v.muted = true;
  };

  const toggleFullscreen = () => {
    const root = rootRef.current as (HTMLDivElement & { webkitRequestFullscreen?: () => void }) | null;
    const video = videoRef.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    const doc = document as Document & {
      webkitFullscreenElement?: Element;
      webkitExitFullscreen?: () => void;
    };
    if (!root || !video) return;
    if (document.fullscreenElement || doc.webkitFullscreenElement) {
      if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
      else doc.webkitExitFullscreen?.();
      return;
    }
    if (root.requestFullscreen) root.requestFullscreen().catch(() => {});
    else if (root.webkitRequestFullscreen) root.webkitRequestFullscreen();
    else video.webkitEnterFullscreen?.(); // iPhone
  };

  const chooseQuality = (q: Quality) => {
    setMenuOpen(false);
    setQuality(q);
    qualityRef.current = q;
    const v = videoRef.current;
    if (!v || !modeRef.current) return; // nog niet gestart: geldt bij de eerste play
    const at = { time: v.currentTime, play: !v.paused };
    if (q === "original") {
      if (modeRef.current !== "file") void attach("file", at);
    } else if (q === "auto") {
      fellBackRef.current = false;
      const want = autoMode();
      if (want !== modeRef.current) void attach(want, at);
      else if (hlsRef.current) hlsRef.current.currentLevel = -1;
    } else if (modeRef.current !== "stream" || !hlsRef.current) {
      void attach("stream", { ...at, level: q });
    } else {
      hlsRef.current.currentLevel = levelIndex(hlsRef.current, q);
    }
  };

  /* ------------------------------------------------------- video-events */

  const updateBuffered = () => {
    const v = videoRef.current;
    if (!v || !v.duration) return;
    let end = 0;
    for (let i = 0; i < v.buffered.length; i++) {
      if (v.buffered.start(i) <= v.currentTime + 0.5) end = Math.max(end, v.buffered.end(i));
    }
    setBuffered(end / v.duration);
  };

  const onLoadedMetadata = () => {
    const v = videoRef.current;
    if (!v) return;
    setDuration(v.duration);
    const p = pendingRef.current;
    pendingRef.current = null;
    if (!p) return;
    if (p.time > 0 && Math.abs(v.currentTime - p.time) > 0.5) v.currentTime = p.time;
    if (p.play) v.play().catch(() => setPlaying(false));
  };

  const onWaiting = () => {
    setBuffering(true);
    if (!canFallBack()) return;
    // Eerste keer laden of spoelen mag iets langer duren dan een hapering.
    if (seekingRef.current || !hasPlayedRef.current) {
      armStall(4000);
      return;
    }
    armStall(2500);
    // Drie haperingen binnen 30 s: de verbinding houdt het origineel niet bij.
    const now = Date.now();
    stallTimesRef.current = [...stallTimesRef.current.filter((s) => now - s < 30_000), now];
    if (stallTimesRef.current.length >= 3) fallBack();
  };

  const onReady = () => {
    setBuffering(false);
    clearStallTimer();
  };

  const onPlaying = () => {
    hasPlayedRef.current = true;
    onReady();
  };

  const onVideoError = () => {
    // Bij hls.js handelt die zelf fouten af; hier enkel bestand/native HLS.
    if (hlsRef.current || !modeRef.current) return;
    if (modeRef.current === "file" && hasStream && !fellBackRef.current) {
      fellBackRef.current = true;
      const v = videoRef.current;
      void attach("stream", { time: v?.currentTime ?? 0, play: true });
      return;
    }
    setError(true);
    setBuffering(false);
  };

  const onVideoPointerUp = (e: ReactPointerEvent<HTMLVideoElement>) => {
    if (e.button !== 0) return;
    // Op touch toont de eerste tik de knoppen; pas daarna pauzeert een tik.
    if (e.pointerType !== "mouse" && playing && !wasVisibleRef.current) return;
    togglePlay();
  };

  /* -------------------------------------------- zichtbaarheid van knoppen */

  const poke = () => {
    setRecentActivity(true);
    window.clearTimeout(idleTimerRef.current);
    idleTimerRef.current = window.setTimeout(() => setRecentActivity(false), 2500);
  };

  const onFocus = (e: ReactFocusEvent<HTMLDivElement>) => {
    const el = e.target as HTMLElement;
    setKeyboardFocus(el.matches(":focus-visible"));
  };
  const onBlur = (e: ReactFocusEvent<HTMLDivElement>) => {
    if (!rootRef.current?.contains(e.relatedTarget as Node | null)) setKeyboardFocus(false);
  };

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    const onButton = (e.target as HTMLElement).tagName === "BUTTON";
    poke();
    switch (e.key) {
      case " ":
      case "k":
      case "K":
        if (onButton && e.key === " ") return; // knop handelt zelf af
        e.preventDefault();
        togglePlay();
        break;
      case "ArrowLeft":
      case "j":
      case "J":
        e.preventDefault();
        seekBy(e.key === "ArrowLeft" ? -5 : -10);
        break;
      case "ArrowRight":
      case "l":
      case "L":
        e.preventDefault();
        seekBy(e.key === "ArrowRight" ? 5 : 10);
        break;
      case "m":
      case "M":
        toggleMute();
        break;
      case "f":
      case "F":
        toggleFullscreen();
        break;
      case "Escape":
        if (menuOpen) {
          e.preventDefault();
          setMenuOpen(false);
        }
        break;
    }
  };

  /* -------------------------------------------------------------- effects */

  // Tijdlijn vloeiend bijwerken tijdens het afspelen.
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const tick = () => {
      const v = videoRef.current;
      if (v && !seekingRef.current) setTime(v.currentTime);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  // Speelt het origineel, dan kent hls.js de Stream-kwaliteiten nog niet: lees
  // ze uit de (kleine) Stream-index, zodat het menu ze toch kan aanbieden.
  const needLevels = mode === "file" && hasStream && levels.length === 0;
  useEffect(() => {
    if (!needLevels || isAppleTouch()) return;
    let alive = true;
    fetch(`${stream}/manifest/video.m3u8`)
      .then((r) => (r.ok ? r.text() : ""))
      .then((text) => {
        const labels = [...text.matchAll(/RESOLUTION=(\d+)x(\d+)/g)].map((m) =>
          labelOf(Number(m[1]), Number(m[2])),
        );
        if (alive) setLevels(uniqueDesc(labels));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [needLevels, stream]);

  // Slide niet meer zichtbaar → pauzeren.
  useEffect(() => {
    if (!active) {
      videoRef.current?.pause();
      setMenuOpen(false);
    }
  }, [active]);

  useEffect(() => {
    // iOS negeert video.volume; daar enkel de mute-knop tonen.
    setCanVolume(!isAppleTouch());
    const onChange = () => {
      const doc = document as Document & { webkitFullscreenElement?: Element };
      const el = document.fullscreenElement || doc.webkitFullscreenElement;
      setFullscreen(!!el && el === rootRef.current);
    };
    document.addEventListener("fullscreenchange", onChange);
    document.addEventListener("webkitfullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      document.removeEventListener("webkitfullscreenchange", onChange);
    };
  }, []);

  // Menu sluiten bij klik ernaast.
  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [menuOpen]);

  useEffect(
    () => () => {
      attachIdRef.current++;
      hlsRef.current?.destroy();
      window.clearTimeout(stallTimerRef.current);
      window.clearTimeout(idleTimerRef.current);
    },
    [],
  );

  /* --------------------------------------------------------------- render */

  const started = mode !== null;
  const controlsVisible =
    !playing || menuOpen || recentActivity || keyboardFocus || scrub !== null;
  const progress = scrub ?? (duration ? time / duration : 0);
  const shownTime = scrub !== null ? scrub * duration : time;

  const autoSuffix =
    quality === "auto" && started
      ? mode === "file"
        ? ` · ${t.original}`
        : levelLabel
          ? ` · ${levelLabel}p`
          : ""
      : "";
  const options: { q: Quality; label: string }[] = [];
  if (hasFile && hasStream) options.push({ q: "original", label: t.original });
  options.push({ q: "auto", label: `${t.auto}${autoSuffix}` });
  // Vaste Stream-kwaliteiten kan enkel hls.js afdwingen (niet de native iOS-player).
  if (levels.length > 1 && !(mode === "stream" && !hlsRef.current)) {
    levels.forEach((l) => options.push({ q: l, label: `${l}p` }));
  }
  const hasMenu = options.length > 1;

  const cls = [
    "vp",
    started && "is-started",
    playing && "is-playing",
    controlsVisible ? "is-active" : "is-idle",
    fullscreen && "is-fullscreen",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      ref={rootRef}
      className={cls}
      role="group"
      aria-label={title}
      onPointerMove={(e) => {
        if (e.pointerType === "mouse") poke();
      }}
      onPointerDown={() => {
        wasVisibleRef.current = controlsVisible;
        poke();
      }}
      onKeyDown={onKeyDown}
      onFocus={onFocus}
      onBlur={onBlur}
    >
      <video
        ref={videoRef}
        poster={poster}
        playsInline
        preload={poster ? "none" : "metadata"}
        onPointerUp={onVideoPointerUp}
        onDoubleClick={toggleFullscreen}
        onLoadedMetadata={onLoadedMetadata}
        onDurationChange={() => setDuration(videoRef.current?.duration || 0)}
        onPlay={() => setPlaying(true)}
        onPause={() => {
          setPlaying(false);
          setBuffering(false);
          clearStallTimer();
        }}
        onEnded={() => setPlaying(false)}
        onWaiting={onWaiting}
        onPlaying={onPlaying}
        onCanPlay={onReady}
        onSeeking={() => {
          seekingRef.current = true;
        }}
        onSeeked={() => {
          seekingRef.current = false;
          setTime(videoRef.current?.currentTime ?? 0);
          updateBuffered();
        }}
        onTimeUpdate={() => {
          if (!playing) setTime(videoRef.current?.currentTime ?? 0);
          updateBuffered();
        }}
        onProgress={updateBuffered}
        onVolumeChange={() => {
          const v = videoRef.current;
          if (!v) return;
          setVolume(v.volume);
          setMuted(v.muted);
        }}
        onError={onVideoError}
      />

      {/* Zelfde beeld als het poster-attribuut hierboven (zelfde URL, dus geen
          extra download). Verdwijnt zodra er afgespeeld wordt; dan neemt de
          poster van de video het naadloos over tot het eerste frame. */}
      {poster && !started && (
        <img className="vp-poster" src={poster} alt={posterAlt ?? title} draggable={false} />
      )}

      {!playing && !buffering && !error && (
        <button type="button" className="vp-big" onClick={togglePlay} aria-label={`${t.play}: ${title}`}>
          <PlayIcon />
        </button>
      )}
      {buffering && !error && <span className="vp-spinner" aria-hidden="true" />}
      {error && <p className="vp-error">{t.error}</p>}

      {started && (
        <div className="vp-chrome">
          <Track
            className="vp-progress"
            value={progress}
            buffered={buffered}
            label={t.seek}
            valueText={`${fmt(shownTime)} / ${fmt(duration)}`}
            onChange={(f, done) => {
              if (done) {
                setScrub(null);
                seekTo(f * duration);
              } else setScrub(f);
            }}
            onStep={(dir, big) => seekBy(dir * (big ? 30 : 5))}
          />

          <div className="vp-row">
            <button
              type="button"
              className="vp-btn"
              onClick={togglePlay}
              aria-label={playing ? t.pause : t.play}
            >
              {playing ? <PauseIcon /> : <PlayIcon />}
            </button>
            <button type="button" className="vp-btn vp-skip" onClick={() => seekBy(-10)} aria-label={t.back}>
              <SkipIcon />
            </button>
            <button type="button" className="vp-btn vp-skip" onClick={() => seekBy(10)} aria-label={t.forward}>
              <SkipIcon forward />
            </button>

            <div className="vp-volume">
              <button
                type="button"
                className="vp-btn"
                onClick={toggleMute}
                aria-label={muted || volume === 0 ? t.unmute : t.mute}
              >
                <VolumeIcon muted={muted || volume === 0} />
              </button>
              {canVolume && (
                <Track
                  className="vp-vol"
                  value={muted ? 0 : volume}
                  label={t.volume}
                  valueText={`${Math.round((muted ? 0 : volume) * 100)}%`}
                  onChange={(f) => setVol(f)}
                  onStep={(dir, big) => setVol((muted ? 0 : volume) + dir * (big ? 0.25 : 0.1))}
                />
              )}
            </div>

            <span className="vp-time">
              {fmt(shownTime)}
              <span className="vp-duration"> / {fmt(duration)}</span>
            </span>

            <span className="vp-spacer" />

            {hasMenu && (
              <div className="vp-menu-wrap" ref={menuRef}>
                <button
                  type="button"
                  className={`vp-btn${menuOpen ? " is-open" : ""}`}
                  onClick={() => setMenuOpen((o) => !o)}
                  aria-label={t.settings}
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                >
                  <SettingsIcon />
                </button>
                {menuOpen && (
                  <div className="vp-menu" role="menu" aria-label={t.quality}>
                    <p className="vp-menu-title">{t.quality}</p>
                    {options.map((o) => {
                      const selected = o.q === quality;
                      return (
                        <button
                          key={String(o.q)}
                          type="button"
                          role="menuitemradio"
                          aria-checked={selected}
                          className={`vp-menu-item${selected ? " is-selected" : ""}`}
                          onClick={() => chooseQuality(o.q)}
                        >
                          <span className="vp-menu-check">{selected && <CheckIcon />}</span>
                          {o.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              className="vp-btn"
              onClick={toggleFullscreen}
              aria-label={fullscreen ? t.exitFullscreen : t.fullscreen}
            >
              <FullscreenIcon exit={fullscreen} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
