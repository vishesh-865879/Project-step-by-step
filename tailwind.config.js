/** Warm brown website palette. */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        plum: '#6D3A14', lilac: '#B8957F', apricot: '#B8957F',
        chiffon: '#ECE8E3', sage: '#AB7941', evergreen: '#4C2B09',
        paper: '#ECE8E3', sand: '#ECE8E3', ink: '#35271E', muted: '#35271E', line: '#B8957F',
        ok: '#6D3A14', warn: '#AB7941', err: '#4C2B09',
      },
      fontFamily: {
        serif: ['Newsreader', 'Georgia', 'serif'],
        sans: ['Manrope', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
