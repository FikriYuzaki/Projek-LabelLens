/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Karla"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        canvas: 'var(--bg-canvas)',
        surface: 'var(--bg-surface)',
        muted: 'var(--bg-muted)',
        subtle: 'var(--border-subtle)',
        ink: 'var(--text-primary)',
        'ink-secondary': 'var(--text-secondary)',
        brand: 'var(--brand-primary)',
        'brand-hover': 'var(--brand-primary-hover)',
        'brand-soft': 'var(--brand-primary-soft)',
        herb: 'var(--brand-accent)',
        'herb-soft': 'var(--brand-accent-soft)',
        allergen: 'var(--status-allergen)',
        'allergen-soft': 'var(--status-allergen-soft)',
        caution: 'var(--status-caution)',
        'caution-soft': 'var(--status-caution-soft)',
      },
    },
  },
  plugins: [],
};
