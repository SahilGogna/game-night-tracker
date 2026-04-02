/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontSize: {
        'xs':   ['13px', { lineHeight: '1.5' }],
        'sm':   ['15px', { lineHeight: '1.5' }],
        'base': ['17px', { lineHeight: '1.6' }],
        'lg':   ['20px', { lineHeight: '1.4' }],
        'xl':   ['24px', { lineHeight: '1.3' }],
        '2xl':  ['28px', { lineHeight: '1.25' }],
        '3xl':  ['36px', { lineHeight: '1.2' }],
        '4xl':  ['44px', { lineHeight: '1.1' }],
      },
      colors: {
        'purple-primary': 'rgb(var(--c-purple-primary) / <alpha-value>)',
        'purple-dark':    'rgb(var(--c-purple-dark)    / <alpha-value>)',
        'purple-light':   'rgb(var(--c-purple-light)   / <alpha-value>)',
        'teal':           'rgb(var(--c-teal)           / <alpha-value>)',
        'teal-light':     'rgb(var(--c-teal-light)     / <alpha-value>)',
        'amber-brand':    'rgb(var(--c-amber-brand)    / <alpha-value>)',
        'amber-light':    'rgb(var(--c-amber-light)    / <alpha-value>)',
        'coral':          'rgb(var(--c-coral)          / <alpha-value>)',
        'coral-light':    'rgb(var(--c-coral-light)    / <alpha-value>)',
        'gray-body':      'rgb(var(--c-gray-body)      / <alpha-value>)',
        'gray-muted':     'rgb(var(--c-gray-muted)     / <alpha-value>)',
        'gray-hint':      'rgb(var(--c-gray-hint)      / <alpha-value>)',
        'gray-border':    'rgb(var(--c-gray-border)    / <alpha-value>)',
        'page-bg':        'rgb(var(--c-page-bg)        / <alpha-value>)',
      },
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
