/**
 * Design Tokens for RootCause AI
 * Centralizes UI constants to ensure a premium and consistent dashboard look.
 */

export const TOKENS = {
  // Theme Colors
  colors: {
    // Brand Colors
    primary: "#2563EB",       // Vibrant Blue
    primaryHover: "#1D4ED8",
    primaryLight: "#3B82F6",

    // Status Colors
    success: "#22C55E",       // Green
    warning: "#F59E0B",       // Orange/Amber
    critical: "#EF4444",      // Red
    info: "#06B6D4",          // Cyan
    neutral: "#64748B",       // Slate Gray

    // Backgrounds (Dark Mode Base)
    background: "#0F172A",    // Deep slate background
    backgroundCard: "#1E293B",// Card container background
    backgroundAlt: "#0B0F19", // Darker section overlays
    border: "#334155",        // Border slate-700
    borderHover: "#475569",   // Border slate-600

    // Text Colors
    textPrimary: "#F8FAFC",   // Bright slate-50
    textSecondary: "#94A3B8", // Muted slate-400
    textMuted: "#64748B",     // Dim slate-500
  },

  // Typography
  typography: {
    fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
  },

  // Font Sizes
  fontSizes: {
    xs: "0.75rem",     // 12px
    sm: "0.875rem",    // 14px
    base: "1rem",      // 16px
    lg: "1.125rem",    // 18px
    xl: "1.25rem",     // 20px
    xxl: "1.5rem",     // 24px
    xxxl: "1.875rem",  // 30px
    title: "2.25rem",   // 36px
  },

  // Spacing (rem based)
  spacing: {
    xs: "0.25rem",     // 4px
    sm: "0.5rem",      // 8px
    md: "0.75rem",     // 12px
    lg: "1rem",        // 16px
    xl: "1.25rem",     // 20px
    xxl: "1.5rem",     // 24px
    xxxl: "2rem",      // 32px
    layout: "2.5rem",  // 40px
  },

  // Border Radius
  borderRadius: {
    none: "0",
    sm: "0.25rem",     // 4px
    md: "0.375rem",     // 6px
    lg: "0.5rem",       // 8px
    xl: "0.75rem",      // 12px
    xxl: "1rem",        // 16px
    full: "9999px",
  },

  // Shadows (Elevations)
  shadows: {
    sm: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
    md: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
    lg: "0 10px 15px -3px rgba(0, 0, 0, 0.3), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
    xl: "0 20px 25px -5px rgba(0, 0, 0, 0.4), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
    glass: "0 8px 32px 0 rgba(0, 0, 0, 0.37)",
  },

  // Motion and Transitions
  motion: {
    durationFast: "0.15s",
    durationNormal: "0.3s",
    durationSlow: "0.5s",
    ease: "cubic-bezier(0.4, 0, 0.2, 1)",
    easeOut: "cubic-bezier(0, 0, 0.2, 1)",
    easeInOut: "cubic-bezier(0.4, 0, 0.2, 1)",
  },

  // Z-Indices
  zIndex: {
    base: 0,
    dropdown: 10,
    sticky: 20,
    sidebar: 30,
    header: 40,
    drawer: 50,
    modal: 100,
    toast: 200,
    tooltip: 300,
  },
};
