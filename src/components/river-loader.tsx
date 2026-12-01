/**
 * "Finding our flow" loader built from the real River Pin logo geometry.
 * Server component: plain SVG + CSS (src/app/loader.css). No JavaScript, timers or state,
 * so there is nothing to clean up and nothing that can keep it on screen: React removes
 * it the moment the page content is ready.
 *
 * Every moving part is an HTML layer animated with transform/opacity only, so the
 * browser can hand the animation to the graphics chip instead of redrawing each frame.
 */

const PIN = "M24 3.5c-8.6 0-15.5 6.7-15.5 15.1C8.5 29.9 24 44.5 24 44.5s15.5-14.6 15.5-25.9C39.5 10.2 32.6 3.5 24 3.5z";
const WAVE_TOP = "M15.5 16.5c2.8-2.4 5.7-2.4 8.5 0s5.7 2.4 8.5 0";
const WAVE_BOTTOM = "M15.5 23.5c2.8-2.4 5.7-2.4 8.5 0s5.7 2.4 8.5 0";

export function RiverLoader({ label = "Loading", fullHeight = true }: { label?: string; fullHeight?: boolean }) {
  return (
    <div className={`river-loader ${fullHeight ? "min-h-[60vh]" : "py-16"}`} role="status" aria-live="polite">
      <div className="rl-stage" aria-hidden="true">
        <span className="rl-ripple" />
        <span className="rl-ripple" />
        <div className="rl-pin">
          <div className="rl-bob">
          <svg viewBox="0 0 48 48" width="84" height="84">
            <path d={PIN} fill="#1F5FBF" />
            <path d={WAVE_TOP} fill="none" stroke="#F5B301" strokeWidth="3" strokeLinecap="round" />
            <path d={WAVE_BOTTOM} fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          </svg>
          {/* Light travelling along the rivers: a bright bar slides under a mask shaped like the two waves. */}
          <span className="rl-flow">
            <span />
          </span>
          </div>
        </div>
      </div>
      <span className="rl-label">{label}…</span>
      <span className="rl-slow">Still loading. Your connection seems slow; the page will appear as soon as it arrives.</span>
    </div>
  );
}
