import React from "react";

/*
 * The app's painted sheet art (scan_sheet_art.dart), redrawn for the web:
 * flat shapes in tones of one colour, white highlights, a soft shadow and
 * sparks, on a tinted rounded square.
 */
const TONES = {
  coral: { tint: "#FFE1DA", mid: "#FF8A65", shade: "#E04A1F", light: "#FFC5B2" },
  violet: { tint: "#EAE3FF", mid: "#9B7BFF", shade: "#6A43F0", light: "#CDBDFF" },
};

const Spark = ({ x, y, r, fill }) => (
  <path
    d={`M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z`}
    fill={fill}
  />
);

const Sparks = ({ t }) => (
  <>
    <Spark x={10} y={22} r={5.5} fill={t.mid} />
    <Spark x={92} y={14} r={4} fill={t.shade} />
    <Spark x={6} y={62} r={3} fill="#fff" />
  </>
);

const Shadow = ({ t, w = 70 }) => (
  <ellipse cx={50} cy={93} rx={w / 2} ry={4} fill={t.shade} opacity={0.18} />
);

/** Round badge with a white glyph, pinned on the corner of the object. */
const Badge = ({ t, x, y, r, glyph }) => {
  const d = r * 0.5;
  const sw = r * 0.26;
  return (
    <g>
      <circle cx={x} cy={y + r * 0.14} r={r} fill={t.shade} />
      <circle cx={x} cy={y} r={r} fill={t.mid} />
      <circle cx={x} cy={y} r={r * 0.86} fill="none" stroke="#fff" strokeWidth={r * 0.12} />
      {glyph === "plus" ? (
        <path d={`M${x - d} ${y}H${x + d}M${x} ${y - d}V${y + d}`} stroke="#fff" strokeWidth={sw} strokeLinecap="round" />
      ) : (
        <path
          d={`M${x - d * 0.92} ${y}L${x - d * 0.2} ${y + d * 0.7}L${x + d} ${y - d * 0.66}`}
          stroke="#fff"
          strokeWidth={sw}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      )}
    </g>
  );
};

/** An open envelope with a card rising out of it: an invitation. */
const Invite = ({ t }) => (
  <>
    <Shadow t={t} />
    <path d="M16 44L47 24L78 44Z" fill={t.shade} />
    <rect x={16} y={44} width={62} height={40} fill={t.shade} />
    <rect x={24} y={20} width={46} height={46} rx={4} fill="#fff" />
    <circle cx={36} cy={32} r={5.5} fill={t.mid} />
    <rect x={45} y={29} width={18} height={3} rx={1.5} fill={t.light} />
    <rect x={45} y={34.5} width={12} height={3} rx={1.5} fill={t.light} />
    <rect x={30} y={43} width={34} height={3} rx={1.5} fill={t.light} />
    <rect x={30} y={49} width={24} height={3} rx={1.5} fill={t.light} />
    <path d="M16 44L47 66L78 44V80Q78 84 74 84H20Q16 84 16 80Z" fill={t.mid} />
    <path d="M16 82L47 64L78 82" stroke={t.light} strokeOpacity={0.6} strokeWidth={1.5} fill="none" />
    <Badge t={t} x={78} y={74} r={13} glyph="plus" />
    <Sparks t={t} />
  </>
);

/** Two people with a tick: a friend who joined. */
const Joined = ({ t }) => (
  <>
    <Shadow t={t} w={76} />
    <circle cx={66} cy={32} r={11} fill={t.light} />
    <rect x={49} y={45} width={34} height={24} rx={12} fill={t.light} />
    <circle cx={42} cy={38} r={13} fill={t.mid} />
    <rect x={22} y={53} width={40} height={29} rx={14} fill={t.mid} />
    <circle cx={38} cy={34} r={3.5} fill="#fff" opacity={0.7} />
    <Badge t={t} x={76} y={72} r={12} glyph="check" />
    <Sparks t={t} />
  </>
);

/** A wrapped present. */
const Gift = ({ t }) => (
  <>
    <Shadow t={t} />
    <rect x={24} y={42} width={52} height={42} rx={4} fill={t.light} />
    <rect x={20} y={32} width={60} height={13} rx={4} fill={t.mid} />
    <rect x={46} y={32} width={8} height={52} fill={t.shade} />
    <ellipse cx={41} cy={26} rx={8} ry={5.5} fill="none" stroke={t.shade} strokeWidth={4.5} />
    <ellipse cx={59} cy={26} rx={8} ry={5.5} fill="none" stroke={t.shade} strokeWidth={4.5} />
    <circle cx={50} cy={30} r={3.5} fill={t.shade} />
    <Sparks t={t} />
  </>
);

const ART = {
  invite: { tone: "coral", Body: Invite },
  joined: { tone: "violet", Body: Joined },
  gift: { tone: "coral", Body: Gift },
};

/**
 * A square of art on its tint. `size` is the side in px; `radius` the
 * corner. Decorative, so hidden from screen readers.
 */
const InviteArt = ({ art = "invite", size = 120, radius = 32, inset = 0.14 }) => {
  const { tone, Body } = ART[art];
  const t = TONES[tone];
  const pad = size * inset;
  return (
    <span
      className="invite-art"
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        background: t.tint,
        padding: pad,
      }}
    >
      <svg viewBox="0 0 100 100" width={size - pad * 2} height={size - pad * 2}>
        <Body t={t} />
      </svg>
    </span>
  );
};

export default InviteArt;
