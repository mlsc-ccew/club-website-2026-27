// src/components/MeetTheTeam/MeetTheTeam.tsx
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { TEAM_DATA } from "../../data/team";
import type { Member, Team } from "../../data/team";
import "./MeetTheTeam.css";

const WinLogo: React.FC = () => (
  <span className="mts-logo" aria-hidden="true">
    <i />
    <i />
    <i />
    <i />
  </span>
);

/* ---------- cute hand-drawn decorations ---------- */
const Sparkle: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M12 1.5 15 9l7.5 3-7.5 3-3 7.5L9 15l-7.5-3L9 9z"
      fill="#ffd84a"
      stroke="#182449"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  </svg>
);

const Laptop: React.FC = () => (
  <svg className="mts-laptop" viewBox="0 0 96 74" aria-hidden="true">
    <g transform="rotate(-5 48 38)">
      <rect x="16" y="6" width="62" height="44" rx="6" fill="#e4e9f8" stroke="#182449" strokeWidth="3" />
      <rect x="22" y="12" width="50" height="32" rx="3" fill="#4aa8ff" />
      <rect x="22" y="12" width="50" height="13" rx="3" fill="#9bd6ff" />
      <g transform="translate(38 19) skewY(-6)">
        <rect width="8" height="8" fill="#f25022" />
        <rect x="9" width="8" height="8" fill="#7fba00" />
        <rect y="9" width="8" height="8" fill="#00a4ef" />
        <rect x="9" y="9" width="8" height="8" fill="#ffb900" />
      </g>
      <path d="M6 54h82l-7 13H13z" fill="#cdd4ea" stroke="#182449" strokeWidth="3" strokeLinejoin="round" />
      <rect x="38" y="58" width="18" height="3.5" rx="1.75" fill="#8d97b8" />
    </g>
    <path d="M84 8l4-6M89 15l6-2M78 3v-5" stroke="#ffb900" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

const Silhouette: React.FC = () => (
  <svg viewBox="0 0 100 75" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="mts-sky2" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#6f8fd2" />
        <stop offset="0.65" stopColor="#d9a98f" />
        <stop offset="1" stopColor="#f0b883" />
      </linearGradient>
    </defs>
    <rect width="100" height="75" fill="url(#mts-sky2)" />
    <circle cx="50" cy="28" r="12" fill="#1d2230" />
    <path d="M18 75c2-20 14-27 32-27s30 7 32 27z" fill="#1d2230" />
  </svg>
);

const MemberCard: React.FC<{ member: Member; onOpen: (m: Member) => void }> = ({
  member,
  onOpen,
}) => {
  const [failed, setFailed] = useState(false);
  return (
    <article
      className="mts-card"
      role="button"
      tabIndex={0}
      title="Click to read the full bio"
      onClick={() => onOpen(member)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(member);
        }
      }}
    >
      <div className="mts-card__bar">
        <WinLogo />
        <span className="mts-card__ctrl" aria-hidden="true">
          <b>–</b>
          <b>▢</b>
          <b className="mts-close">✕</b>
        </span>
      </div>
      <div className="mts-card__body">
        <div className="mts-card__photo">
          {member.photo && !failed ? (
            <img
              src={member.photo}
              alt={member.name}
              loading="lazy"
              onError={() => setFailed(true)}
            />
          ) : (
            <svg
              viewBox="0 0 100 75"
              preserveAspectRatio="xMidYMid slice"
              role="img"
              aria-label={member.name}
            >
              <defs>
                <linearGradient id="mts-sky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#6f8fd2" />
                  <stop offset="0.65" stopColor="#d9a98f" />
                  <stop offset="1" stopColor="#f0b883" />
                </linearGradient>
              </defs>
              <rect width="100" height="75" fill="url(#mts-sky)" />
              <circle cx="50" cy="28" r="12" fill="#1d2230" />
              <path d="M18 75c2-20 14-27 32-27s30 7 32 27z" fill="#1d2230" />
            </svg>
          )}
        </div>
        <h3 className="mts-card__name" title={member.name}>
          {member.name}
        </h3>
        <span
          className={`mts-card__role ${member.isHead ? "is-head" : ""}`}
          title={member.position}
        >
          {member.position}
        </span>
        <p className="mts-card__bio" title={member.bio}>
          {member.bio}
        </p>
      </div>
    </article>
  );
};

interface FolderChild {
  id: string;
  label: string;
  icon: string;
  keywords: string[];
}

interface FolderGroup {
  id: string;
  label: string;
  keywords?: string[];
  children?: FolderChild[];
}

const FOLDER_GROUPS: FolderGroup[] = [
  {
    id: "directors",
    label: "Directors",
    keywords: ["core", "director"],
  },
  {
    id: "techsphere",
    label: "Techsphere",
    children: [
      { id: "web-dev", label: "Web dev", icon: "🌐", keywords: ["web-dev", "webdev", "web dev", "technical"] },
      { id: "web3", label: "Web3", icon: "⛓️", keywords: ["web3", "web 3"] },
      { id: "agentic", label: "Agentic", icon: "🤖", keywords: ["agentic", "ai"] },
    ],
  },
  {
    id: "skillsphere",
    label: "Skillsphere",
    children: [
      { id: "social-media", label: "Social Media", icon: "📣", keywords: ["social-media", "social", "media", "marketing"] },
      { id: "content", label: "Content", icon: "✍️", keywords: ["content"] },
      { id: "finance", label: "Finance", icon: "💰", keywords: ["finance", "treasury"] },
      { id: "pr", label: "PR", icon: "🤝", keywords: ["pr", "public-relations", "public relations", "outreach", "events"] },
      { id: "design", label: "Design", icon: "🎨", keywords: ["design"] },
    ],
  },
];

interface MeetTheTeamPageProps {
  data?: Team[];
  teams?: Team[];
  onClose?: () => void;
  embedded?: boolean;
  [key: string]: unknown;
}

export const MeetTheTeamPage: React.FC<MeetTheTeamPageProps> = (props) => {
  const TEAMS: Team[] =
    (Array.isArray(props.data) && props.data.length ? props.data : undefined) ??
    (Array.isArray(props.teams) && props.teams.length ? props.teams : undefined) ??
    TEAM_DATA;

  const embedded = props.embedded === true;

  /* ---------- match sidebar folder to TEAM_DATA (with safe fallback) ---------- */
  const findTeamByKeywords = useCallback(
    (keywords: string[]): Team | undefined => {
      const lower = keywords.map((k) => k.toLowerCase());
      return TEAMS.find((t) => {
        const id = t.id.toLowerCase();
        const label = t.label.toLowerCase();
        return lower.some((k) =>
          k === "pr"
            ? id === "pr" || /\bpr\b/.test(label)
            : id.includes(k) || label.includes(k)
        );
      });
    },
    [TEAMS]
  );

  const resolveChildTeam = useCallback(
    (child: FolderChild): Team => {
      const matched = findTeamByKeywords(child.keywords);
      if (matched) return matched;
      return {
        id: child.id,
        label: child.label,
        icon: child.icon,
        members: [],
      };
    },
    [findTeamByKeywords]
  );

  const [activeId, setActiveId] = useState(TEAMS[0].id);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    techsphere: false,
    skillsphere: false,
  });

  const [pos, setPos] = useState(0);
  const [positions, setPositions] = useState(1);
  const trackRef = useRef<HTMLDivElement>(null);

  const allResolvedTeams = useMemo(() => {
    const map = new Map<string, Team>();
    TEAMS.forEach((t) => map.set(t.id, t));
    FOLDER_GROUPS.forEach((g) => {
      g.children?.forEach((c) => {
        const resolved = resolveChildTeam(c);
        if (!map.has(resolved.id)) map.set(resolved.id, resolved);
      });
    });
    return map;
  }, [TEAMS, resolveChildTeam]);

  const team = allResolvedTeams.get(activeId) ?? TEAMS[0];

  /* ---------- contextual tabs for the active folder group ---------- */
  const activeGroup = useMemo(
    () =>
      FOLDER_GROUPS.find(
        (g) =>
          g.children?.some((c) => resolveChildTeam(c).id === team.id) ||
          (g.keywords && findTeamByKeywords(g.keywords)?.id === team.id)
      ),
    [findTeamByKeywords, resolveChildTeam, team.id]
  );

  const visibleTabs: Team[] = useMemo(() => {
    if (!activeGroup?.children) return [team];
    return activeGroup.children.map((c) => resolveChildTeam(c));
  }, [activeGroup, resolveChildTeam, team]);

  /* ---------- window state (minimize / maximize / close / drag) ---------- */
  const [selected, setSelected] = useState<Member | null>(null);
  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  const [minimized, setMinimized] = useState(false);
  const [maximized, setMaximized] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const drag = useRef<{ sx: number; sy: number; ox: number; oy: number } | null>(null);

  const closeWindow = () => {
    if (props.onClose) props.onClose();
    else window.location.assign("/");
  };

  const onTitleDown = (e: React.PointerEvent<HTMLElement>) => {
    if (maximized) return;
    if ((e.target as HTMLElement).closest("button")) return;
    drag.current = { sx: e.clientX, sy: e.clientY, ox: offset.x, oy: offset.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onTitleMove = (e: React.PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d) return;
    const maxX = window.innerWidth / 2 - 60;
    const maxY = window.innerHeight / 2 - 40;
    setOffset({
      x: Math.max(-maxX, Math.min(maxX, d.ox + e.clientX - d.sx)),
      y: Math.max(-maxY, Math.min(maxY, d.oy + e.clientY - d.sy)),
    });
  };
  const onTitleUp = () => {
    drag.current = null;
  };

  /* ---------- carousel measuring ---------- */
  const slideWidth = () =>
    (trackRef.current?.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0;

  const measure = useCallback(() => {
    const el = trackRef.current;
    const w = slideWidth();
    if (!el || !w) return;
    setPositions(Math.max(1, Math.round((el.scrollWidth - el.clientWidth) / w) + 1));
  }, []);

  useEffect(() => {
    setPos(0);
    trackRef.current?.scrollTo({ left: 0 });
    const id = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(id);
  }, [activeId, measure]);

  useEffect(() => {
    const id = requestAnimationFrame(measure);
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", measure);
    };
  }, [measure, minimized, maximized]);

  const goTo = (i: number) =>
    trackRef.current?.scrollTo({ left: i * slideWidth(), behavior: "smooth" });
  const step = (dir: 1 | -1) =>
    trackRef.current?.scrollBy({ left: dir * slideWidth(), behavior: "smooth" });
  const onScroll = () => {
    const w = slideWidth();
    if (!w || !trackRef.current) return;
    setPos(Math.round(trackRef.current.scrollLeft / w));
  };

  const tabLabel = (t: Team) => (t.id === "core" ? "Directors" : t.label.replace(/ Team$/, ""));

  return (
    <>
      <div className={`mts-root ${maximized ? "is-max" : ""} ${embedded ? "is-embedded" : ""}`}>
        <section
          className={`mts-window ${maximized ? "is-max" : ""} ${minimized ? "is-min" : ""} ${embedded ? "is-embedded" : ""}`}
          style={
            maximized || embedded
              ? undefined
              : { transform: `translate(${offset.x}px, ${offset.y}px)` }
          }
          aria-label="Meet the Team window"
        >
          {!embedded && (
            <header
              className="mts-titlebar"
              onPointerDown={onTitleDown}
              onPointerMove={onTitleMove}
              onPointerUp={onTitleUp}
              onPointerCancel={onTitleUp}
              onDoubleClick={() => setMaximized((m) => !m)}
            >
              <WinLogo />
              <span className="mts-titlebar__text">MLSC | Meet the Team</span>
              <span className="mts-titlebar__btns">
                <button aria-label="Minimize" title="Minimize" onClick={() => setMinimized(true)}>
                  –
                </button>
                <button
                  aria-label={maximized ? "Restore" : "Maximize"}
                  title={maximized ? "Restore" : "Maximize"}
                  onClick={() => setMaximized((m) => !m)}
                >
                  {maximized ? "❐" : "▢"}
                </button>
                <button aria-label="Close" title="Close" className="mts-close" onClick={closeWindow}>
                  ✕
                </button>
              </span>
            </header>
          )}

          <div className="mts-body">
            {/* Nested Sidebar (starts collapsed) */}
            <aside className="mts-side">
              <div className="mts-side__brand">
                <WinLogo />
                MLSC
              </div>

              <ul className="mts-side__list">
                {FOLDER_GROUPS.map((group) => {
                  const isDirect = !group.children;
                  const directTeam =
                    isDirect && group.keywords ? findTeamByKeywords(group.keywords) : undefined;
                  const directActive =
                    isDirect && (directTeam?.id === team.id || group.id === activeId);
                  const hasActiveChild = group.children?.some(
                    (c) => resolveChildTeam(c).id === team.id
                  );
                  const isOpen = !!openGroups[group.id];

                  return (
                    <li key={group.id} className="mts-folder-group">
                      <button
                        type="button"
                        className={`mts-folder-btn ${directActive || hasActiveChild ? "is-active" : ""}`}
                        onClick={() => {
                          if (isDirect) {
                            setOpenGroups({ techsphere: false, skillsphere: false });
                            setActiveId(directTeam ? directTeam.id : TEAMS[0].id);
                          } else {
                            const willOpen = !openGroups[group.id];
                            setOpenGroups({ [group.id]: willOpen });
                            if (willOpen && group.children?.[0]) {
                              setActiveId(resolveChildTeam(group.children[0]).id);
                            }
                          }
                        }}
                      >
                        <span className={`mts-folder-ico ${isOpen && !isDirect ? "is-open" : ""}`} />
                        <span className="mts-folder-btn__label">{group.label}</span>
                        <span className="mts-folder-btn__arrow">
                          {isDirect ? (directActive ? "›" : "") : isOpen ? "▾" : "▸"}
                        </span>
                      </button>

                      {group.children && isOpen && (
                        <ul className="mts-subfolder-list">
                          {group.children.map((sub) => {
                            const resolved = resolveChildTeam(sub);
                            const subActive = resolved.id === team.id;
                            return (
                              <li key={sub.id} className="mts-subfolder-item">
                                <button
                                  type="button"
                                  className={`mts-subfolder-btn ${subActive ? "is-active" : ""}`}
                                  onClick={() => setActiveId(resolved.id)}
                                >
                                  <span className="mts-folder-ico is-sub" />
                                  <span className="mts-folder-btn__label">{sub.label}</span>
                                  {subActive && <span className="mts-folder-btn__arrow">›</span>}
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>

              <a href="/" className="mts-back">
                <span>‹</span> Back to Home
              </a>
            </aside>

            {/* Main Content */}
            <main className="mts-main">
              <div className="mts-hero">
                <Sparkle className="mts-spark a" />
                <Sparkle className="mts-spark b" />
                <Sparkle className="mts-spark c" />
                <div className="mts-hero__ring">
                  <h1>Meet the Team</h1>
                  <p className="mts-hero__sub">The minds behind MLSC ♥</p>
                </div>
                <svg className="mts-cursor" viewBox="0 0 24 32" aria-hidden="true">
                  <path
                    d="M2 2v22l6-5 4 9 5-2-4-9h8z"
                    fill="#fff"
                    stroke="#182449"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                </svg>
                <div className="mts-note">
                  Build. Learn.
                  <br />
                  Grow. Together.
                  <span className="mts-note__heart" aria-hidden="true">♡</span>
                </div>
              </div>

              {/* Contextual Folder Tabs */}
              <div className="mts-tabs" role="tablist">
                {visibleTabs.map((t) => (
                  <button
                    key={t.id}
                    role="tab"
                    aria-selected={t.id === team.id}
                    className={`mts-tab ${t.id === team.id ? "is-active" : ""}`}
                    onClick={() => setActiveId(t.id)}
                  >
                    <span>{t.icon}</span>
                    {tabLabel(t)}
                  </button>
                ))}
              </div>

              <div className="mts-panel">
                <button className="mts-arrow left" onClick={() => step(-1)} aria-label="Previous">
                  ‹
                </button>

                <div className="mts-carousel" ref={trackRef} onScroll={onScroll}>
                  {team.members.map((m, idx) => (
                    <div className="mts-slide" key={`${team.id}-${idx}`}>
                      <MemberCard member={m} onOpen={setSelected} />
                    </div>
                  ))}
                </div>

                <button className="mts-arrow right" onClick={() => step(1)} aria-label="Next">
                  ›
                </button>

                <div className="mts-dots">
                  {Array.from({ length: positions }).map((_, i) => (
                    <button
                      key={i}
                      className={`mts-dot ${i === pos ? "is-active" : ""}`}
                      onClick={() => goTo(i)}
                      aria-label={`Go to position ${i + 1}`}
                    />
                  ))}
                </div>
              </div>

              {/* 3 Rounded Rectangular Pillar Tabs */}
              <div className="mts-bottom">
                <div className="mts-pills">
                  <span className="mts-pill">
                    <span className="mts-pill__ico">🚀</span>
                    <strong>Build</strong>
                  </span>
                  <span className="mts-pill">
                    <span className="mts-pill__ico">🧠</span>
                    <strong>Learn</strong>
                  </span>
                  <span className="mts-pill">
                    <span className="mts-pill__ico">🤝</span>
                    <strong>Grow</strong>
                  </span>
                </div>
              </div>

              <Laptop />
            </main>
          </div>
        </section>
      </div>

      {/* Minimized Taskbar Chip */}
      {minimized && (
        <button className="mts-chip" onClick={() => setMinimized(false)}>
          <WinLogo /> MLSC | Meet the Team
        </button>
      )}

      {/* Full-Bio Modal Popup */}
      {selected &&
        createPortal(
          <div className="mts-root mts-overlay" onClick={() => setSelected(null)}>
            <div
              className="mts-dialog"
              role="dialog"
              aria-modal="true"
              aria-label={selected.name}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mts-dialog__bar">
                <WinLogo />
                <span className="mts-dialog__title">{selected.name}</span>
                <button
                  className="mts-dialog__x"
                  aria-label="Close"
                  onClick={() => setSelected(null)}
                >
                  ✕
                </button>
              </div>
              <div className="mts-dialog__body">
                <div className="mts-dialog__photo">
                  <Silhouette />
                  {selected.photo && (
                    <img
                      src={selected.photo}
                      alt={selected.name}
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  )}
                </div>
                <div className="mts-dialog__info">
                  <h3>{selected.name}</h3>
                  <span className={`mts-card__role ${selected.isHead ? "is-head" : ""}`}>
                    {selected.position}
                  </span>
                  <p className="mts-dialog__bio">{selected.bio}</p>
                  <button className="mts-dialog__ok" onClick={() => setSelected(null)}>
                    OK
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};

export default MeetTheTeamPage;