/** Build-time Tailwind config for the compiled stylesheet.
 *  Design tokens live in assets/js/tailwind-config.js (kept as the single source of truth).
 *  Usage: npm run css:build
 */
const tokens = require('./assets/js/tailwind-config.js');

module.exports = {
  ...tokens,
  content: ['./index.html', './assets/js/main.js'],
  plugins: [require('@tailwindcss/forms'), require('@tailwindcss/container-queries')],
};
