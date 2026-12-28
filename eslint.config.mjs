import next from "eslint-config-next/core-web-vitals";
import ts from "eslint-config-next/typescript";
const config = [
  ...next,
  ...ts,
  { ignores: [".next/**", ".data/**", "node_modules/**", "tools/**", "test-results/**", "playwright-report/**", "next-env.d.ts"] },
  { files: ["src/components/site/{Header,Footer}.tsx", "src/app/global-not-found.tsx", "src/app/[[]locale[]]/layout.tsx"], rules: { "@next/next/no-html-link-for-pages": "off" } }, // these cross into another root layout: a full page load is correct
  { rules: { "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }] } },
  { files: ["tests/**"], rules: { "react-hooks/rules-of-hooks": "off" } }, // Playwright's use() is not React
];
export default config;
