import Link from "next/link";

/** River Pin mark: a map pin (place) with two river waves (the Niger and Kaduna rivers). */
export function LogoMark({ size = 36, onDark = false }: { size?: number; onDark?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path
        d="M24 3.5c-8.6 0-15.5 6.7-15.5 15.1C8.5 29.9 24 44.5 24 44.5s15.5-14.6 15.5-25.9C39.5 10.2 32.6 3.5 24 3.5z"
        fill={onDark ? "#F5B301" : "#1F5FBF"}
      />
      <path
        d="M15.5 16.5c2.8-2.4 5.7-2.4 8.5 0s5.7 2.4 8.5 0"
        fill="none"
        stroke={onDark ? "#0F2A44" : "#F5B301"}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M15.5 23.5c2.8-2.4 5.7-2.4 8.5 0s5.7 2.4 8.5 0"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Logo({ onDark = false }: { onDark?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label="Jobs in NigerMx home">
      <LogoMark onDark={onDark} />
      <span className={`font-display text-lg font-bold leading-none ${onDark ? "text-white" : "text-navy"}`}>
        Jobs in <span className={onDark ? "text-amber" : "text-blue"}>Niger</span>Mx
      </span>
    </Link>
  );
}
