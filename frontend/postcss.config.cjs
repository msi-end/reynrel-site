const path = require('path');

module.exports = {
  plugins: {
    // Explicit path: the backend runs Vite from its own folder during `npm run dev`.
    tailwindcss: { config: path.join(__dirname, 'tailwind.config.js') },
    autoprefixer: {},
  },
}
