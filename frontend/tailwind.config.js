/**
 * EduAdmin — tailwind.config.js
 * Design System: Academic Precision
 *
 * @type {import('tailwindcss').Config}
 */
export default {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,html}",
    "./app/**/*.{js,ts,jsx,tsx}",
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],

  darkMode: "class",

  theme: {
    screens: {
      xs: "480px",
      sm: "640px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
      "2xl": "1440px",
    },

    extend: {
      colors: {
        paper: {
          DEFAULT: "var(--bg-paper)",
          dark: "#0B1120",
        },

        surface: {
          DEFAULT: "var(--bg-surface)",
          2: "var(--bg-surface-2)",
          3: "var(--bg-surface-3)",
          "dark-1": "#131C2E",
          "dark-2": "#1B263B",
          "dark-3": "#24324A",
        },

        ink: {
          1: "var(--ink-1)",
          2: "var(--ink-2)",
          3: "var(--ink-3)",
          4: "var(--ink-4)",
          d1: "#F3F4F6",
          d2: "#9CA3AF",
          d3: "#6B7280",
          d4: "#4B5563",
        },

        rule: {
          DEFAULT: "var(--rule)",
          md: "var(--rule-md)",
          dark: "rgba(241, 245, 249, 0.08)",
          "dark-md": "rgba(241, 245, 249, 0.14)",
        },

        primary: {
          50: "#EFF6FF",
          100: "#DBEAFE",
          200: "#BFDBFE",
          300: "#93C5FD",
          400: "#60A5FA",
          500: "#3B82F6",
          DEFAULT: "var(--primary)",
          600: "#1D4ED8",
          700: "#1E40AF",
          800: "#1E3A8A",
          900: "#172554",
          fill: "var(--primary-fill)",
          text: "var(--primary-text)",
          border: "var(--primary-border)",
        },

        success: {
          fill: "var(--green-fill)",
          text: "var(--green-text)",
          border: "var(--green-border)",
          DEFAULT: "var(--green)",
        },

        warning: {
          fill: "var(--amber-fill)",
          text: "var(--amber-text)",
          border: "var(--amber-border)",
          DEFAULT: "var(--amber)",
        },

        danger: {
          fill: "var(--red-fill)",
          text: "var(--red-text)",
          border: "var(--red-border)",
          DEFAULT: "var(--red)",
        },

        honor: {
          fill: "var(--teal-fill)",
          text: "var(--teal-text)",
          border: "var(--teal-border)",
          DEFAULT: "var(--teal)",
        },

        info: {
          fill: "var(--sky-fill)",
          text: "var(--sky-text)",
          border: "var(--sky-border)",
          DEFAULT: "var(--sky)",
        },

        /* Backward-compatible semantic aliases */
        warm: {
          50: "#EFF6FF",
          100: "#DBEAFE",
          200: "#BFDBFE",
          400: "var(--primary)",
          600: "var(--primary-hover)",
          800: "#1E40AF",
          900: "#1E3A8A",
          fill: "var(--primary-fill)",
          text: "var(--primary-text)",
          border: "var(--primary-border)",
        },
        "ink-blue": {
          fill: "var(--primary-fill)",
          text: "var(--primary-text)",
          border: "var(--primary-border)",
        },
        "ink-green": {
          fill: "var(--green-fill)",
          text: "var(--green-text)",
          border: "var(--green-border)",
        },
        "ink-amber": {
          fill: "var(--amber-fill)",
          text: "var(--amber-text)",
          border: "var(--amber-border)",
        },
        "ink-red": {
          fill: "var(--red-fill)",
          text: "var(--red-text)",
          border: "var(--red-border)",
        },
        "ink-sage": {
          fill: "var(--teal-fill)",
          text: "var(--teal-text)",
          border: "var(--teal-border)",
        },

        sidebar: {
          bg: "var(--sidebar-bg)",
          text: "var(--sidebar-text)",
          "text-active": "var(--sidebar-text-active)",
          active: "var(--sidebar-active-bg)",
          border: "var(--sidebar-border)",
          accent: "var(--sidebar-accent)",
        },
      },

      fontFamily: {
        sans: ["'Plus Jakarta Sans'", "'Be Vietnam Pro'", "system-ui", "sans-serif"],
        serif: ["'Be Vietnam Pro'", "'Plus Jakarta Sans'", "sans-serif"],
        mono: ["'JetBrains Mono'", "'Fira Code'", "monospace"],
        display: ["'Be Vietnam Pro'", "'Plus Jakarta Sans'", "sans-serif"],
      },

      fontSize: {
        "2xs": ["0.6875rem", { lineHeight: "1rem" }],
        xs: ["0.75rem", { lineHeight: "1.125rem" }],
        sm: ["0.875rem", { lineHeight: "1.25rem" }],
        base: ["0.9375rem", { lineHeight: "1.5rem" }],
        md: ["1rem", { lineHeight: "1.5rem" }],
        lg: ["1.125rem", { lineHeight: "1.75rem" }],
        xl: ["1.25rem", { lineHeight: "1.75rem" }],
        "2xl": ["1.5rem", { lineHeight: "2rem" }],
        "3xl": ["1.875rem", { lineHeight: "2.25rem" }],
        "4xl": ["2.25rem", { lineHeight: "2.5rem" }],
        "5xl": ["3rem", { lineHeight: "1" }],
      },

      fontWeight: {
        light: "300",
        regular: "400",
        medium: "500",
        semibold: "600",
        bold: "700",
      },

      letterSpacing: {
        tightest: "-0.035em",
        tighter: "-0.025em",
        tight: "-0.015em",
        snug: "-0.01em",
        normal: "0em",
        wide: "0.025em",
        wider: "0.06em",
        widest: "0.09em",
        label: "0.08em",
      },

      spacing: {
        "sidebar-w": "240px",
        "topbar-h": "56px",
      },

      borderRadius: {
        none: "0px",
        xs: "2px",
        sm: "4px",
        DEFAULT: "8px",
        md: "8px",
        lg: "10px",
        xl: "14px",
        "2xl": "18px",
        full: "9999px",
      },

      boxShadow: {
        none: "none",
        xs: "var(--shadow-xs)",
        sm: "var(--shadow-sm)",
        md: "var(--shadow-md)",
        lg: "var(--shadow-lg)",
        "focus-blue": "0 0 0 3px rgba(29, 78, 216, 0.18)",
        "focus-warm": "0 0 0 3px rgba(29, 78, 216, 0.18)",
        "focus-red": "0 0 0 3px rgba(220, 38, 38, 0.18)",
      },

      transitionDuration: {
        fast: "140ms",
        base: "200ms",
        slow: "300ms",
      },

      transitionTimingFunction: {
        smooth: "cubic-bezier(0.23, 1, 0.32, 1)",
        out: "cubic-bezier(0.23, 1, 0.32, 1)",
        "in-out": "cubic-bezier(0.77, 0, 0.175, 1)",
        drawer: "cubic-bezier(0.32, 0.72, 0, 1)",
      },

      zIndex: {
        base: "0",
        raised: "10",
        dropdown: "200",
        sticky: "300",
        overlay: "400",
        modal: "500",
        toast: "600",
        tooltip: "700",
      },

      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "scale-in": {
          from: { opacity: "0", transform: "scale(0.96)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
        "slide-right": {
          from: { opacity: "0", transform: "translateX(-10px)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
        shimmer: {
          from: { backgroundPosition: "-200% 0" },
          to: { backgroundPosition: "200% 0" },
        },
        "pulse-dot": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.4" },
        },
      },

      animation: {
        "fade-up": "fade-up 200ms cubic-bezier(0.23, 1, 0.32, 1) forwards",
        "fade-in": "fade-in 150ms cubic-bezier(0.23, 1, 0.32, 1) forwards",
        "scale-in": "scale-in 180ms cubic-bezier(0.23, 1, 0.32, 1) forwards",
        "slide-right": "slide-right 200ms cubic-bezier(0.23, 1, 0.32, 1) forwards",
        shimmer: "shimmer 1.8s linear infinite",
        "pulse-dot": "pulse-dot 2s ease-in-out infinite",
      },
    },
  },

  plugins: [
    function ({ addComponents, addUtilities }) {
      addComponents({
        ".btn": {
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "6px",
          fontFamily: "var(--font-sans)",
          fontSize: "0.875rem",
          fontWeight: "600",
          lineHeight: "1.2",
          padding: "8px 16px",
          borderRadius: "var(--r-md)",
          border: "1px solid transparent",
          cursor: "pointer",
          transition:
            "background-color 140ms var(--ease-out), border-color 140ms var(--ease-out), color 140ms var(--ease-out), transform 140ms var(--ease-out), opacity 140ms var(--ease-out)",
          userSelect: "none",
          whiteSpace: "nowrap",
        },
        ".btn:active:not(:disabled)": {
          transform: "scale(0.97)",
        },
        ".btn-primary, .btn-warm": {
          background: "var(--primary)",
          color: "#FFFFFF",
          borderColor: "var(--primary)",
        },
        ".btn-primary:hover:not(:disabled), .btn-warm:hover:not(:disabled)": {
          background: "var(--primary-hover)",
          borderColor: "var(--primary-hover)",
        },
        ".btn-secondary": {
          background: "var(--bg-surface)",
          color: "var(--ink-1)",
          borderColor: "var(--rule-md)",
        },
        ".btn-secondary:hover:not(:disabled)": {
          background: "var(--bg-surface-2)",
        },
        ".btn-ghost": {
          background: "transparent",
          color: "var(--ink-2)",
        },
        ".btn-ghost:hover:not(:disabled)": {
          background: "var(--bg-surface-2)",
          color: "var(--ink-1)",
        },
        ".btn-danger": {
          background: "var(--red-fill)",
          color: "var(--red-text)",
          borderColor: "var(--red-border)",
        },
        ".btn-danger:hover:not(:disabled)": {
          background: "var(--red)",
          color: "#FFFFFF",
          borderColor: "var(--red)",
        },
        ".btn-sm": {
          padding: "6px 12px",
          fontSize: "0.75rem",
          borderRadius: "var(--r-md)",
        },
        ".btn-lg": {
          padding: "11px 22px",
          fontSize: "1rem",
          borderRadius: "var(--r-lg)",
        },
        ".btn-icon": {
          padding: "8px",
        },

        /* PILLS */
        ".pill": {
          display: "inline-flex",
          alignItems: "center",
          gap: "5px",
          padding: "3px 10px",
          borderRadius: "var(--r-full)",
          fontSize: "0.75rem",
          fontWeight: "600",
          fontFamily: "var(--font-sans)",
          border: "1px solid transparent",
          whiteSpace: "nowrap",
          flexShrink: "0",
        },
        ".pill-dot": {
          width: "5px",
          height: "5px",
          borderRadius: "9999px",
          background: "currentColor",
          flexShrink: "0",
        },
        ".pill-blue, .pill-warm": {
          background: "var(--primary-fill)",
          color: "var(--primary-text)",
          borderColor: "var(--primary-border)",
        },
        ".pill-green": {
          background: "var(--green-fill)",
          color: "var(--green-text)",
          borderColor: "var(--green-border)",
        },
        ".pill-amber": {
          background: "var(--amber-fill)",
          color: "var(--amber-text)",
          borderColor: "var(--amber-border)",
        },
        ".pill-red": {
          background: "var(--red-fill)",
          color: "var(--red-text)",
          borderColor: "var(--red-border)",
        },
        ".pill-sage, .pill-violet, .pill-teal": {
          background: "var(--teal-fill)",
          color: "var(--teal-text)",
          borderColor: "var(--teal-border)",
        },
        ".pill-info": {
          background: "var(--sky-fill)",
          color: "var(--sky-text)",
          borderColor: "var(--sky-border)",
        },

        /* INPUTS */
        ".input-field": {
          display: "flex",
          alignItems: "center",
          gap: "8px",
          background: "var(--bg-surface)",
          border: "1px solid var(--rule-md)",
          borderRadius: "var(--r-md)",
          padding: "0 12px",
          transition: "border-color 140ms var(--ease-out), box-shadow 140ms var(--ease-out)",
        },
        ".input-field:focus-within": {
          borderColor: "var(--primary)",
          boxShadow: "0 0 0 3px rgba(29, 78, 216, 0.14)",
        },
        ".input-field input, .input-field textarea, .input-field select": {
          width: "100%",
          minWidth: "0",
          border: "none",
          outline: "none",
          background: "transparent",
          fontFamily: "var(--font-sans)",
          fontSize: "0.875rem",
          color: "var(--ink-1)",
          padding: "9px 0",
        },
        ".input-field input::placeholder, .input-field textarea::placeholder": {
          color: "var(--ink-4)",
        },
        ".input-error .input-field": {
          borderColor: "var(--red)",
        },
        ".input-label": {
          fontSize: "0.75rem",
          fontWeight: "600",
          letterSpacing: "0.02em",
          color: "var(--ink-2)",
        },
        ".input-helper": {
          fontSize: "0.75rem",
          color: "var(--ink-3)",
        },
        ".input-error-msg": {
          fontSize: "0.75rem",
          color: "var(--red-text)",
        },

        /* STAT CARD */
        ".stat-card": {
          background: "var(--bg-surface)",
          border: "1px solid var(--rule)",
          borderRadius: "var(--r-lg)",
          padding: "16px 18px",
          boxShadow: "var(--shadow-xs)",
        },
        ".stat-label": {
          fontSize: "0.75rem",
          fontWeight: "600",
          color: "var(--ink-3)",
          marginBottom: "8px",
        },
        ".stat-value": {
          fontFamily: "var(--font-serif)",
          fontSize: "1.75rem",
          fontWeight: "700",
          fontVariantNumeric: "tabular-nums",
          color: "var(--ink-1)",
          letterSpacing: "-0.03em",
          lineHeight: "1.1",
        },

        /* CARD */
        ".card": {
          background: "var(--bg-surface)",
          border: "1px solid var(--rule)",
          borderRadius: "var(--r-xl)",
          boxShadow: "var(--shadow-xs)",
          overflow: "hidden",
        },
        ".card-header": {
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          padding: "16px 20px",
          borderBottom: "1px solid var(--rule)",
        },
        ".card-title": {
          fontFamily: "var(--font-serif)",
          fontSize: "1rem",
          fontWeight: "600",
          color: "var(--ink-1)",
          letterSpacing: "-0.015em",
        },
        ".card-subtitle": {
          fontSize: "0.75rem",
          color: "var(--ink-3)",
          marginTop: "2px",
        },
        ".card-body": {
          padding: "20px",
        },
        ".card-footer": {
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          gap: "8px",
          padding: "12px 20px",
          borderTop: "1px solid var(--rule)",
          background: "var(--bg-surface-2)",
        },

        /* DATA TABLE */
        ".data-table": {
          width: "100%",
          borderCollapse: "collapse",
        },
        ".data-table thead th": {
          fontSize: "0.6875rem",
          fontWeight: "700",
          letterSpacing: "0.06em",
          textTransform: "uppercase",
          color: "var(--ink-3)",
          padding: "10px 16px",
          textAlign: "left",
          background: "var(--bg-surface-2)",
          borderBottom: "1px solid var(--rule)",
        },
        ".data-table tbody tr": {
          borderBottom: "1px solid var(--rule)",
          transition: "background-color 120ms var(--ease-out)",
        },
        ".data-table tbody tr:last-child": {
          borderBottom: "none",
        },
        ".data-table tbody tr:hover td": {
          background: "var(--bg-surface-2)",
        },
        ".data-table tbody td": {
          padding: "12px 16px",
          fontSize: "0.875rem",
          color: "var(--ink-2)",
          verticalAlign: "middle",
        },
        ".data-table tbody td:first-child": {
          color: "var(--ink-1)",
          fontWeight: "500",
        },

        /* SKELETON */
        ".skeleton": {
          backgroundSize: "200% 100%",
          animation: "shimmer 1.8s linear infinite",
          borderRadius: "var(--r-md)",
          backgroundImage:
            "linear-gradient(90deg, var(--bg-surface-2) 0%, var(--bg-surface-3) 50%, var(--bg-surface-2) 100%)",
        },

        ".divider": {
          height: "1px",
          background: "var(--rule)",
          border: "none",
          margin: "0",
        },
      });

      addUtilities({
        ".bg-paper": { background: "var(--bg-paper)" },
        ".bg-surface": { background: "var(--bg-surface)" },
        ".bg-surface-2": { background: "var(--bg-surface-2)" },
        ".bg-surface-3": { background: "var(--bg-surface-3)" },
        ".text-ink-1": { color: "var(--ink-1)" },
        ".text-ink-2": { color: "var(--ink-2)" },
        ".text-ink-3": { color: "var(--ink-3)" },
        ".border-rule": { borderColor: "var(--rule)" },
        ".border-rule-md": { borderColor: "var(--rule-md)" },
        ".transition-fast": {
          transition: "background-color 140ms var(--ease-out), border-color 140ms var(--ease-out), color 140ms var(--ease-out), opacity 140ms var(--ease-out)",
        },
        ".transition-base": {
          transition: "background-color 200ms var(--ease-out), border-color 200ms var(--ease-out), color 200ms var(--ease-out), opacity 200ms var(--ease-out), transform 200ms var(--ease-out)",
        },
        ".transition-slow": {
          transition: "transform 300ms var(--ease-drawer), opacity 240ms var(--ease-out)",
        },
        ".safe-bottom": { paddingBottom: "env(safe-area-inset-bottom)" },
        ".safe-top": { paddingTop: "env(safe-area-inset-top)" },
      });
    },
  ],
};
