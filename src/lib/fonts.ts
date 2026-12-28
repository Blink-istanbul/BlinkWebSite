import localFont from "next/font/local";

const display = localFont({ src: "../fonts/archivo-display.woff2", variable: "--f-display", weight: "400 700", display: "swap", declarations: [{ prop: "font-stretch", value: "62% 100%" }], adjustFontFallback: false, fallback: ["Arial Narrow", "sans-serif"] });
const body = localFont({ src: "../fonts/instrument-sans.woff2", variable: "--f-body", weight: "400 600", display: "swap" });
export const fonts = `${display.variable} ${body.variable}`;
