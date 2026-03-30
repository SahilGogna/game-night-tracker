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
        'purple-primary': '#7622D7',
        'purple-dark': '#460078',
        'purple-light': '#EDE8FD',
        'teal': '#1D9E75',
        'teal-light': '#E1F5EE',
        'amber-brand': '#EF9F27',
        'amber-light': '#FAEEDA',
        'coral': '#D85A30',
        'coral-light': '#FAECE7',
        'gray-body': '#444441',
        'gray-muted': '#888780',
        'gray-hint': '#B4B2A9',
        'gray-border': '#D3D1C7',
        'page-bg': '#F5F4F0',
      },
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
