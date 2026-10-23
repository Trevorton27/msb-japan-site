import type { SVGProps } from "react";

// Thin-stroke line icons for the public site's icon navigation (Design B).
// One family: 48×48 grid, 1.25 stroke, round joins, colour from currentColor.

function Icon({ children, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable="false"
      className="h-auto w-full"
      {...props}
    >
      {children}
    </svg>
  );
}

export function LotusIcon() {
  return (
    <Icon>
      <path d="M24 12c-4 4.5-5 10-2.5 16.5L24 32l2.5-3.5C29 22 28 16.5 24 12z" />
      <path d="M21.5 28.5c-3-3.5-7.5-6-12.5-6.5 0 5.5 4.5 9.5 15 9.5" />
      <path d="M26.5 28.5c3-3.5 7.5-6 12.5-6.5 0 5.5-4.5 9.5-15 9.5" />
      <path d="M17.5 20.5c-1-2.5-1-4.5-.5-6.5 2.5 1 4.5 2.5 6 4.5" />
      <path d="M30.5 20.5c1-2.5 1-4.5.5-6.5-2.5 1-4.5 2.5-6 4.5" />
      <path d="M10 35c4 1.5 9 2 14 2s10-.5 14-2" />
    </Icon>
  );
}

export function MountainsIcon() {
  return (
    <Icon>
      <path d="M4 36l12-16 6 7 7-12 15 21z" />
      <path d="M12.5 24.5l3.5-4.5 2.5 3" />
      <path d="M25.5 21l3.5-6 4 5.5-2.5-1-1.5 2-2-1.5z" />
      <path d="M6 40h36" />
    </Icon>
  );
}

export function SanghaIcon() {
  return (
    <Icon>
      <circle cx="24" cy="14" r="3.5" />
      <path d="M17 37v-9c0-4.5 3-8 7-8s7 3.5 7 8v9" />
      <circle cx="12.5" cy="18" r="3" />
      <path d="M7 37v-7c0-3.8 2.5-6.8 5.5-6.8 1.4 0 2.6.5 3.6 1.4" />
      <circle cx="35.5" cy="18" r="3" />
      <path d="M41 37v-7c0-3.8-2.5-6.8-5.5-6.8-1.4 0-2.6.5-3.6 1.4" />
      <path d="M21 37v-6M27 37v-6" />
    </Icon>
  );
}

export function TempleIcon() {
  return (
    <Icon>
      <path d="M5 19c6 0 13-3 19-8 6 5 13 8 19 8" />
      <path d="M9 19.5v2h30v-2" />
      <path d="M12 21.5V38M36 21.5V38" />
      <path d="M8 38h32" />
      <path d="M18 38v-9h12v9" />
      <path d="M24 29v9" />
      <path d="M15 25h18" />
    </Icon>
  );
}

export function LampIcon() {
  return (
    <Icon>
      <path d="M24 8c-3 4-4 6.5-4 8.5a4 4 0 008 0c0-2-1-4.5-4-8.5z" />
      <path d="M24 21v2" />
      <path d="M13 25h22c-1 5-5.5 8-11 8s-10-3-11-8z" />
      <path d="M24 33v4" />
      <path d="M17 40h14l-2-3H19z" />
    </Icon>
  );
}

export function ScrollIcon() {
  return (
    <Icon>
      <path d="M14 9h22v28a3 3 0 01-3 3H12" />
      <path d="M14 9a3 3 0 00-3 3v25a3 3 0 006 0v-2h19" />
      <path d="M20 16h11M20 21h11M20 26h7" />
    </Icon>
  );
}

export function MeditatorIcon() {
  return (
    <Icon>
      <circle cx="24" cy="11" r="3.5" />
      <path d="M24 15c-4 0-6 3-6.5 7l-1 7" />
      <path d="M24 15c4 0 6 3 6.5 7l1 7" />
      <path d="M17 26.5c2 1.5 4.5 2 7 2s5-.5 7-2" />
      <path d="M9 36c3-4 9-6 15-6s12 2 15 6c-5 2-10 2.5-15 2.5S14 38 9 36z" />
    </Icon>
  );
}

export function DharmaWheelIcon() {
  return (
    <Icon>
      <circle cx="24" cy="24" r="14" />
      <circle cx="24" cy="24" r="3" />
      <path d="M24 10v11M24 27v11M10 24h11M27 24h11M14.1 14.1l7.8 7.8M26.1 26.1l7.8 7.8M33.9 14.1l-7.8 7.8M21.9 26.1l-7.8 7.8" />
      <path d="M24 6v4M24 38v4M6 24h4M38 24h4" />
    </Icon>
  );
}

export function StupaIcon() {
  return (
    <Icon>
      <path d="M24 4v3" />
      <path d="M22.5 7h3l1 10h-5z" />
      <path d="M22.2 10.5h3.6M21.9 13.8h4.2" />
      <path d="M20 17h8v3h-8z" />
      <path d="M15 30c0-5.5 4-9.5 9-9.5s9 4 9 9.5" />
      <path d="M12 30h24M10 34h28M8 38h32" />
    </Icon>
  );
}

export function BellIcon() {
  return (
    <Icon>
      <path d="M24 5v3" />
      <path d="M21 8h6v4h-6z" />
      <path d="M17 34c0-6 1-15 7-21 6 6 7 15 7 21" />
      <path d="M13 34h22c0 1.7-1.3 3-3 3H16c-1.7 0-3-1.3-3-3z" />
      <path d="M24 37v3" />
      <circle cx="24" cy="41.5" r="1.5" />
      <path d="M20 26h8" />
    </Icon>
  );
}

export function PechaIcon() {
  return (
    <Icon>
      <path d="M5 18h38v12H5z" />
      <path d="M5 22h38M5 26h38" />
      <path d="M8 14h32M8 34h32" />
      <circle cx="24" cy="24" r="2" />
    </Icon>
  );
}

export function ScreenIcon() {
  return (
    <Icon>
      <rect x="8" y="10" width="32" height="21" rx="1" />
      <path d="M18 38h12M24 31v7" />
      <path d="M22 17l6 3.5-6 3.5z" />
    </Icon>
  );
}

export function FishIcon() {
  return (
    <Icon>
      <path d="M8 24c4-6 10-9 16-9 6 0 11 4 14 9-3 5-8 9-14 9-6 0-12-3-16-9z" />
      <path d="M38 24l5-5v10z" />
      <circle cx="16" cy="22" r="1" />
      <path d="M8 34c3 1.5 6 1.5 9 0s6-1.5 9 0 6 1.5 9 0" />
    </Icon>
  );
}
