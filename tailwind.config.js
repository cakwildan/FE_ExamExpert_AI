/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Modern professional color palette with better contrast and accessibility
        'primary': '#1E40AF',      // Deep blue
        'primary-dark': '#1E3A8A',  // Darker blue
        'secondary': '#0891B2',     // Soft teal
        'secondary-dark': '#0E7490', // Darker teal
        'accent': '#EA580C',        // Warm orange
        'accent-dark': '#C2410C',   // Darker orange
        'dark-iron': '#222831',     // Dark iron
        'success': '#059669',       // Green
        'warning': '#D97706',       // Amber
        'error': '#DC2626',         // Red
        'info': '#2563EB',          // Blue
        
        // Neutral colors
        'gray-50': '#F8FAFC',
        'gray-100': '#F1F5F9',
        'gray-200': '#E2E8F0',
        'gray-300': '#CBD5E1',
        'gray-400': '#94A3B8',
        'gray-500': '#64748B',
        'gray-600': '#475569',
        'gray-700': '#334155',
        'gray-800': '#1F2937',
        'gray-900': '#111827',
        
        // Neo-Brutalism colors
        'brutalist-black': '#000000',
        'brutalist-white': '#FFFFFF',
        'brutalist-gray': '#F5F5F5',
        'brutalist-dark-gray': '#374151',
        
        // Neo-Brutalism accent colors
        'brutalist-blue': '#00D4FF',      // Electric blue
        'brutalist-pink': '#FF006E',      // Hot pink
        'brutalist-yellow': '#FFD700',    // Bright yellow
        'brutalist-green': '#32FF32',     // Lime green
        'brutalist-orange': '#FF4500',    // Orange
        
        // Neon colors (same as brutalist for consistency)
        'neon-blue': '#00D4FF',           // Electric blue
        'neon-pink': '#FF006E',           // Hot pink
        'neon-yellow': '#FFD700',         // Bright yellow
        'neon-green': '#32FF32',          // Lime green
        'neon-orange': '#FF4500',         // Orange
      },
      fontFamily: {
        'sans': ['Inter', 'system-ui', 'sans-serif'],
        'display': ['Inter', 'system-ui', 'sans-serif'],
        'mono': ['JetBrains Mono', 'Consolas', 'monospace'],
      },
      boxShadow: {
        'sm': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        'DEFAULT': '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
        'md': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        'lg': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        'xl': '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
        '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        'inner': 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)',
        
        // Neo-Brutalism shadows
        'brutalist': '8px 8px 0px 0px #000000',
        'brutalist-sm': '4px 4px 0px 0px #000000',
        'brutalist-lg': '12px 12px 0px 0px #000000',
        
        // Neo-Brutalism colored shadows
        'brutalist-blue': '8px 8px 0px 0px #00D4FF',
        'brutalist-pink': '8px 8px 0px 0px #FF006E',
        'brutalist-yellow': '8px 8px 0px 0px #FFD700',
        'brutalist-green': '8px 8px 0px 0px #32FF32',
        'brutalist-orange': '8px 8px 0px 0px #FF4500',
      },
      animation: {
        'bounce-brutalist': 'bounce-brutalist 1s infinite',
      },
    },
  },
  plugins: [],
}
