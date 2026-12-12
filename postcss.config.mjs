// Configuration PostCSS : fait tourner Tailwind CSS v4 sur les feuilles de style (ADR 024).
// Tailwind v4 gère lui-même les imports et les préfixes navigateur.
const configuration = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default configuration;
