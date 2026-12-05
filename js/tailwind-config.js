window.tailwind = window.tailwind || {};
tailwind.config = {
  theme: {
    extend: {
      colors: {
        obsidian: '#050507',
        onyx: '#0B0B0F',
        velvet: '#121218',
        gold: {
          50: '#FCF8EC',
          100: '#F7ECC8',
          200: '#F2D77E',
          300: '#E5C158',
          400: '#D4AF37',
          500: '#C59234',
          600: '#9E7120',
          700: '#785415',
          800: '#4F370E',
          900: '#2A1D07',
        },
        ivory: '#F7F4EC',
        ash: '#A8A298',
      },
      fontFamily: {
        display: ['Cinzel', 'Georgia', 'serif'],
        editorial: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        gold: '0 10px 40px -10px rgba(212, 175, 55, 0.25)',
        'gold-lg': '0 20px 60px -15px rgba(212, 175, 55, 0.35)',
      },
      backgroundImage: {
        'gold-gradient': 'linear-gradient(135deg, #B8862D 0%, #D4AF37 45%, #F3D982 75%, #C59234 100%)',
        'obsidian-radial': 'radial-gradient(circle at top center, rgba(212, 175, 55, 0.12) 0%, rgba(5, 5, 7, 0) 60%)',
      },
    },
  },
};
