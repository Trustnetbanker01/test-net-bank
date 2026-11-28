import { cn } from "@/lib/cn";

export type TrustIllustrationVariant =
  | "hero"
  | "auth"
  | "admin"
  | "add-funds"
  | "empty-inbox"
  | "empty-transfers"
  | "empty-loans"
  | "empty-cards";

const sizes: Record<TrustIllustrationVariant, { w: number; h: number }> = {
  hero: { w: 400, h: 320 },
  auth: { w: 360, h: 280 },
  admin: { w: 280, h: 220 },
  "add-funds": { w: 360, h: 280 },
  "empty-inbox": { w: 200, h: 160 },
  "empty-transfers": { w: 200, h: 160 },
  "empty-loans": { w: 200, h: 160 },
  "empty-cards": { w: 200, h: 160 },
};

export function TrustIllustration({
  variant,
  className,
  animated = true,
  priority,
  label = "Illustration",
}: {
  variant: TrustIllustrationVariant;
  className?: string;
  animated?: boolean;
  priority?: boolean;
  /** Accessible name when the art carries meaning (e.g. add-funds scene). */
  label?: string;
}) {
  const { w, h } = sizes[variant];
  const wrap = cn(
    "trust-illustration select-none",
    animated && "trust-illustration--animated",
    priority && "trust-illustration--priority",
    className,
  );

  const decoratesOnly = variant !== "add-funds";

  return (
    <div
      className={wrap}
      role="img"
      aria-hidden={decoratesOnly ? true : undefined}
      aria-label={decoratesOnly ? undefined : label}
    >
      <svg
        viewBox={`0 0 ${w} ${h}`}
        width="100%"
        height="auto"
        className="mx-auto max-w-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        {variant === "hero" && <HeroScene w={w} h={h} />}
        {variant === "auth" && <AuthScene w={w} h={h} />}
        {variant === "admin" && <AdminScene w={w} h={h} />}
        {variant === "add-funds" && <AddFundsScene w={w} h={h} />}
        {variant === "empty-inbox" && <InboxScene />}
        {variant === "empty-transfers" && <TransfersScene />}
        {variant === "empty-loans" && <LoansScene />}
        {variant === "empty-cards" && <CardsScene />}
      </svg>
    </div>
  );
}

function HeroScene({ w, h }: { w: number; h: number }) {
  return (
    <>
      <defs>
        <linearGradient id="hero-sky" x1="0" y1="0" x2={w} y2={h}>
          <stop offset="0%" stopColor="var(--trust-primary)" stopOpacity="0.12" />
          <stop offset="100%" stopColor="var(--trust-navy)" stopOpacity="0.04" />
        </linearGradient>
        <linearGradient id="hero-phone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1d4ed8" />
          <stop offset="100%" stopColor="#0a192f" />
        </linearGradient>
        <linearGradient id="hero-screen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </linearGradient>
        <linearGradient id="hero-shimmer" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="168" y2="0">
          <stop offset="0%" stopColor="#fff" stopOpacity="0" />
          <stop offset="50%" stopColor="#fff" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width={w} height={h} rx="24" fill="url(#hero-sky)" />
      <circle className="trust-illus-orb trust-illus-orb--a" cx={w * 0.15} cy={h * 0.2} r="48" fill="var(--trust-primary)" opacity="0.15" />
      <circle className="trust-illus-orb trust-illus-orb--b" cx={w * 0.88} cy={h * 0.75} r="56" fill="#38bdf8" opacity="0.12" />
      <g className="trust-illus-float-phone" transform={`translate(${w * 0.22}, ${h * 0.12})`}>
        <rect width="140" height="260" rx="28" fill="url(#hero-phone)" />
        <rect x="12" y="36" width="116" height="188" rx="12" fill="url(#hero-screen)" />
        <rect x="52" y="16" width="36" height="6" rx="3" fill="#fff" opacity="0.35" />
        <rect x="28" y="56" width="72" height="8" rx="4" fill="#fff" opacity="0.5" />
        <rect x="28" y="72" width="48" height="6" rx="3" fill="#fff" opacity="0.25" />
        <rect x="28" y="100" width="84" height="56" rx="10" fill="#fff" opacity="0.12" />
        <rect x="28" y="168" width="84" height="36" rx="8" fill="#fff" opacity="0.2" />
      </g>
      <g className="trust-illus-float-card" transform={`translate(${w * 0.52}, ${h * 0.38})`}>
        <rect width="168" height="104" rx="14" fill="#0f2744" stroke="var(--trust-primary)" strokeWidth="2" opacity="0.95" />
        <rect x="16" y="20" width="40" height="28" rx="6" fill="#fbbf24" opacity="0.85" />
        <rect x="16" y="68" width="72" height="8" rx="4" fill="#fff" opacity="0.35" />
        <rect x="100" y="72" width="52" height="8" rx="4" fill="#fff" opacity="0.25" />
        <rect className="trust-illus-shimmer" x="0" y="0" width="168" height="104" rx="14" fill="url(#hero-shimmer)" opacity="0.35" />
      </g>
    </>
  );
}

function AuthScene({ w, h }: { w: number; h: number }) {
  return (
    <>
      <rect width={w} height={h} rx="20" fill="var(--trust-chrome-muted)" opacity="0.6" />
      <circle className="trust-illus-pulse-ring" cx={w / 2} cy={h * 0.42} r="72" fill="none" stroke="var(--trust-primary)" strokeWidth="2" opacity="0.25" />
      <circle className="trust-illus-orb trust-illus-orb--a" cx={w * 0.2} cy={h * 0.25} r="32" fill="var(--trust-primary)" opacity="0.1" />
      <g transform={`translate(${w / 2 - 56}, ${h * 0.28})`}>
        <path
          d="M56 8 L104 28 V56 C104 76 82 92 56 100 C30 92 8 76 8 56 V28 Z"
          fill="var(--trust-primary)"
          opacity="0.15"
          stroke="var(--trust-primary)"
          strokeWidth="2"
        />
        <path
          d="M38 52 L50 64 L76 36"
          fill="none"
          stroke="var(--trust-primary)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="40" y="108" width="32" height="40" rx="8" fill="var(--trust-navy)" opacity="0.85" />
        <circle cx="56" cy="128" r="10" fill="var(--trust-chrome)" />
        <rect x="48" y="136" width="16" height="20" rx="4" fill="var(--trust-chrome)" opacity="0.5" />
      </g>
      <rect className="trust-illus-dash-line" x={w * 0.15} y={h * 0.78} width={w * 0.7} height="2" rx="1" fill="var(--trust-primary)" opacity="0.35" />
    </>
  );
}

function AddFundsScene({ w, h }: { w: number; h: number }) {
  const phoneX = w * 0.5;
  const phoneY = h * 0.14;
  return (
    <>
      <defs>
        <linearGradient id="add-funds-sky" x1="0" y1="0" x2={w} y2={h}>
          <stop offset="0%" stopColor="var(--trust-primary)" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.06" />
        </linearGradient>
        <linearGradient id="add-funds-phone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e40af" />
          <stop offset="100%" stopColor="#0a192f" />
        </linearGradient>
        <linearGradient id="add-funds-screen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </linearGradient>
        <linearGradient id="add-funds-shimmer" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="140" y2="0">
          <stop offset="0%" stopColor="#fff" stopOpacity="0" />
          <stop offset="50%" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width={w} height={h} rx="22" fill="url(#add-funds-sky)" />
      <circle
        className="trust-illus-orb trust-illus-orb--a"
        cx={w * 0.14}
        cy={h * 0.18}
        r="40"
        fill="var(--trust-primary)"
        opacity="0.12"
      />
      <circle
        className="trust-illus-orb trust-illus-orb--b"
        cx={w * 0.9}
        cy={h * 0.78}
        r="44"
        fill="#22c55e"
        opacity="0.1"
      />

      <g transform={`translate(${w * 0.08}, ${h * 0.2})`}>
        <g className="trust-illus-add-funds-person">
        <ellipse cx="56" cy="176" rx="42" ry="10" fill="var(--trust-navy)" opacity="0.08" />
        <path
          d="M56 118 V156"
          stroke="var(--trust-navy)"
          strokeWidth="20"
          strokeLinecap="round"
          opacity="0.9"
        />
        <path
          d="M40 150 H72"
          stroke="var(--trust-navy)"
          strokeWidth="16"
          strokeLinecap="round"
          opacity="0.85"
        />
        <circle cx="56" cy="52" r="30" fill="var(--trust-chrome)" stroke="var(--trust-navy)" strokeWidth="2" />
        <circle className="trust-illus-blink" cx="46" cy="48" r="3.5" fill="var(--trust-navy)" />
        <circle className="trust-illus-blink trust-illus-blink--delay" cx="66" cy="48" r="3.5" fill="var(--trust-navy)" />
        <path
          d="M48 60 Q56 66 64 60"
          stroke="var(--trust-primary)"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M56 82 C88 82 108 64 118 48"
          stroke="var(--trust-navy)"
          strokeWidth="14"
          strokeLinecap="round"
          fill="none"
        />
        <g transform="translate(112, 40)">
          <g className="trust-illus-coin-flow trust-illus-coin-flow--a">
            <circle r="16" fill="#fbbf24" stroke="#b45309" strokeWidth="2" />
            <text y="6" textAnchor="middle" fontSize="16" fontWeight="700" fontFamily="system-ui" fill="#78350f">
              +
            </text>
          </g>
        </g>
        </g>
      </g>

      <path
        className="trust-illus-coin-arc"
        d={`M ${w * 0.36} ${h * 0.38} Q ${w * 0.44} ${h * 0.22} ${phoneX + 48} ${phoneY + 68}`}
        fill="none"
        stroke="var(--trust-primary)"
        strokeWidth="2"
        strokeDasharray="6 5"
        opacity="0.35"
      />

      <g className="trust-illus-float-phone" transform={`translate(${phoneX}, ${phoneY})`}>
        <rect width="132" height="210" rx="24" fill="url(#add-funds-phone)" />
        <rect x="11" y="34" width="110" height="148" rx="12" fill="url(#add-funds-screen)" />
        <rect x="42" y="18" width="48" height="6" rx="3" fill="#fff" opacity="0.35" />
        <rect x="22" y="48" width="88" height="10" rx="5" fill="#fff" opacity="0.45" />
        <rect x="22" y="66" width="56" height="7" rx="3.5" fill="#fff" opacity="0.25" />
        <rect className="trust-illus-balance-rise" x="22" y="88" width="88" height="32" rx="8" fill="#fff" opacity="0.18" />
        <rect className="trust-illus-balance-rise" x="22" y="94" width="48" height="20" rx="6" fill="#22c55e" opacity="0.55" />
        <rect className="trust-illus-shimmer" x="0" y="0" width="132" height="210" rx="24" fill="url(#add-funds-shimmer)" opacity="0.4" />
        <circle className="trust-illus-blink" cx="66" cy="178" r="20" fill="var(--trust-primary)" />
        <text x="66" y="184" textAnchor="middle" fontSize="22" fontWeight="700" fontFamily="system-ui" fill="#fff">
          +
        </text>
      </g>

      <g transform={`translate(${w * 0.4}, ${h * 0.35})`}>
        <g className="trust-illus-coin-flow trust-illus-coin-flow--b">
          <circle r="11" fill="#fbbf24" opacity="0.9" />
        </g>
      </g>
      <g transform={`translate(${w * 0.45}, ${h * 0.42})`}>
        <g className="trust-illus-coin-flow trust-illus-coin-flow--c">
          <circle r="8" fill="#fcd34d" opacity="0.75" />
        </g>
      </g>
    </>
  );
}

function AdminScene({ w, h }: { w: number; h: number }) {
  const cx = w / 2;
  const cy = h / 2;
  return (
    <>
      <rect width={w} height={h} rx="16" fill="transparent" />
      {[90, 62, 34].map((r, i) => (
        <circle key={r} cx={cx} cy={cy} r={r} fill="none" stroke="var(--trust-primary)" strokeOpacity={0.12 + i * 0.06} strokeWidth="1.5" />
      ))}
      <g className="trust-illus-radar-sweep" transform={`translate(${cx}, ${cy})`}>
        <path d="M 0 0 L 0 -90 A 90 90 0 0 1 63.6 -63.6 Z" fill="var(--trust-primary)" opacity="0.2" />
      </g>
      <circle cx={cx} cy={cy} r="8" fill="var(--trust-primary)" />
      <circle className="trust-illus-blink" cx={cx + 40} cy={cy - 24} r="5" fill="#22c55e" />
      <circle className="trust-illus-blink trust-illus-blink--delay" cx={cx - 52} cy={cy + 18} r="4" fill="#f59e0b" />
    </>
  );
}

function InboxScene() {
  return (
    <g transform="translate(20, 20)">
      <rect width="160" height="120" rx="16" fill="var(--trust-chrome-muted)" />
      <rect x="24" y="32" width="112" height="72" rx="10" fill="var(--trust-card)" stroke="var(--trust-border-strong)" />
      <path d="M24 48 L80 88 L136 48" fill="none" stroke="var(--trust-primary)" strokeWidth="2" opacity="0.5" />
      <circle className="trust-illus-blink" cx="130" cy="38" r="10" fill="var(--trust-primary)" />
      <path d="M126 38 L130 42 L138 34" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}

function TransfersScene() {
  return (
    <g transform="translate(10, 30)">
      <circle cx="40" cy="50" r="32" fill="var(--trust-primary)" opacity="0.15" stroke="var(--trust-primary)" strokeWidth="2" />
      <circle cx="150" cy="50" r="32" fill="var(--trust-primary)" opacity="0.15" stroke="var(--trust-primary)" strokeWidth="2" />
      <path
        className="trust-illus-dash-march"
        d="M72 50 H118"
        stroke="var(--trust-primary)"
        strokeWidth="3"
        strokeDasharray="8 6"
        strokeLinecap="round"
      />
      <polygon points="118,44 130,50 118,56" fill="var(--trust-primary)" />
    </g>
  );
}

function LoansScene() {
  return (
    <g transform="translate(28, 16)">
      <rect className="trust-illus-float-card" x="20" y="8" width="88" height="110" rx="8" fill="var(--trust-card)" stroke="var(--trust-border-strong)" />
      <rect x="32" y="28" width="48" height="6" rx="3" fill="var(--trust-muted)" opacity="0.35" />
      <rect x="32" y="42" width="64" height="6" rx="3" fill="var(--trust-muted)" opacity="0.25" />
      <rect x="32" y="56" width="40" height="6" rx="3" fill="var(--trust-muted)" opacity="0.25" />
      <circle cx="56" cy="100" r="22" fill="var(--trust-primary)" opacity="0.2" stroke="var(--trust-primary)" />
      <text x="56" y="106" textAnchor="middle" fill="var(--trust-primary)" fontSize="16" fontWeight="700" fontFamily="system-ui">
        $
      </text>
    </g>
  );
}

function CardsScene() {
  return (
    <g transform="translate(24, 24)">
      <rect className="trust-illus-float-card" x="0" y="20" width="140" height="88" rx="12" fill="#0f2744" stroke="var(--trust-border-strong)" />
      <rect className="trust-illus-float-card trust-illus-float-card--delay" x="12" y="0" width="140" height="88" rx="12" fill="var(--trust-primary)" opacity="0.85" />
      <rect x="28" y="16" width="36" height="26" rx="5" fill="#fbbf24" opacity="0.9" />
      <rect x="28" y="52" width="56" height="6" rx="3" fill="#fff" opacity="0.4" />
    </g>
  );
}