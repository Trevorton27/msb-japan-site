import { Noto_Sans_JP, Shippori_Mincho } from "next/font/google";

// The only two typefaces on the site: Shippori Mincho for headings,
// Noto Sans JP for everything else. Wired up in globals.css.
export const headingFont = Shippori_Mincho({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-shippori-mincho",
  display: "swap",
});

// Body text is light (300) everywhere. Only that weight is loaded, and
// globals.css turns off faux-bold so bold utilities can't thicken it.
export const bodyFont = Noto_Sans_JP({
  subsets: ["latin"],
  weight: "300",
  variable: "--font-noto-sans-jp",
  display: "swap",
});

export const fontVariables = `${headingFont.variable} ${bodyFont.variable}`;
