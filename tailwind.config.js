export default {
  content: ['./index.html', './src/**/*.js'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter Variable', 'system-ui', '-apple-system', 'sans-serif'] },
      colors: {
        brand: {
          50: '#EEF2FF',
          100: '#E0E7FF',
          200: '#C7D2FE',
          500: '#6366F1',
          600: '#4F46E5',
          700: '#4338CA',
          900: '#1E1B4B'
        },
        accent: {
          50: '#FFFBEB',
          100: '#FEF3C7',
          500: '#F59E0B',
          600: '#D97706'
        }
      },
      boxShadow: {
        card: '0 8px 30px -12px rgba(30, 27, 75, 0.06), 0 1px 3px rgba(15, 23, 42, 0.03)',
        cardHover: '0 16px 36px -12px rgba(79, 70, 229, 0.14), 0 2px 6px rgba(15, 23, 42, 0.04)',
        pill: '0 4px 14px -2px rgba(79, 70, 229, 0.25)'
      }
    }
  }
};
