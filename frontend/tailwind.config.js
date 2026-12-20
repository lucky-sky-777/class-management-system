/**
 * Class Management — tailwind.config.js
 * All semantic colors resolve to CSS custom properties so Light & Dark modes stay in sync.
 *
 * @type {import('tailwindcss').Config}
 */

module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx,html}",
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
          "dark-2": "#1C273D",
          "dark-3": "#26344E",
        },

        ink: {
          1: "var(--ink-1)",
          2: "var(--ink-2)",
          3: "var(--ink-3)",
          4: "var(--ink-4)",
          d1: "#F1F5F9",
          d2: "#CBD5E1",
          d3: "#94A3B8",
          d4: "#334155",
        },

        rule: {
          DEFAULT: "var(--rule)",
          md: "var(--rule-md)",
          lg: "var(--rule-lg)",
          dark: "rgba(241,245,249,0.09)",
          "dark-md": "rgba(241,245,249,0.15)",
        },

        primary: {
          50: "#EFF6FF",
          100: "#DBEAFE",
          200: "#BFDBFE",
          300: "#93C5FD",
          400: "#60A5FA",
          500: "#3B82F6",
          DEFAULT: "var(--primary)",
          600: "#2563EB",
          700: "#1D4ED8",
          800: "#1E40AF",
          900: "#1E3A8A",
          solid: "var(--primary-solid)",
          "solid-hover": "var(--primary-solid-hover)",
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
          fill: "var(--violet-fill)",
          text: "var(--violet-text)",
          border: "var(--violet-border)",
          DEFAULT: "var(--violet)",
        },

        info: {
          fill: "var(--sky-fill)",
          text: "var(--sky-text)",
          border: "var(--sky-border)",
          DEFAULT: "var(--sky)",
        },

        /* Backward-compat aliases mapped to live CSS vars */
        warm: {
          50: "var(--primary-fill)",
          100: "var(--primary-fill)",
          200: "var(--primary-border)",
          400: "var(--primary-solid)",
          600: "var(--primary-solid-hover)",
          800: "var(--primary-text)",
          900: "var(--primary-text)",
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
          fill: "var(--violet-fill)",
          text: "var(--violet-text)",
          border: "var(--violet-border)",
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
        serif: ["'Be Vietnam Pro'", "'Plus Jakarta Sans'", "system-ui", "sans-serif"],
        display: ["'Be Vietnam Pro'", "'Plus Jakarta Sans'", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "SFMono-Regular", "monospace"],
      },

      fontSize: {
        "2xs": ["0.6875rem", { lineHeight: "1rem" }],
        xs: ["0.75rem", { lineHeight: "1.125rem" }],
        sm: ["0.875rem", { lineHeight: "1.25rem" }],
        base: ["1rem", { lineHeight: "1.5rem" }],
        md: ["1.0625rem", { lineHeight: "1.55rem" }],
        lg: ["1.125rem", { lineHeight: "1.65rem" }],
        xl: ["1.25rem", { lineHeight: "1.75rem" }],
        "2xl": ["1.5rem", { lineHeight: "2rem" }],
        "3xl": ["1.875rem", { lineHeight: "2.25rem" }],
        "4xl": ["2.25rem", { lineHeight: "2.5rem" }],
      },

      spacing: {
        "sidebar-w": "240px",
        "topbar-h": "56px",
      },

      borderRadius: {
        none: "0px",
        xs: "4px",
        sm: "6px",
        DEFAULT: "8px",
        md: "8px",
        lg: "12px",
        xl: "16px",
        "2xl": "20px",
        "3xl": "24px",
        full: "9999px",
      },

      boxShadow: {
        none: "none",
        xs: "var(--shadow-xs)",
        sm: "var(--shadow-sm)",
        md: "var(--shadow-md)",
        lg: "var(--shadow-lg)",
        "focus-blue": "0 0 0 3px rgba(37, 99, 235, 0.22)",
        "focus-warm": "0 0 0 3px rgba(37, 99, 235, 0.22)",
        "focus-red": "0 0 0 3px rgba(220, 38, 38, 0.20)",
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
        "dropdown-in": {
          from: { opacity: "0", transform: "scale(0.95) translateY(-4px)" },
          to: { opacity: "1", transform: "scale(1) translateY(0)" },
        },
        "modal-in": {
          from: { opacity: "0", transform: "scale(0.96) translateY(6px)" },
          to: { opacity: "1", transform: "scale(1) translateY(0)" },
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
        "fade-in": "fade-in 150ms ease forwards",
        "scale-in": "scale-in 160ms cubic-bezier(0.23, 1, 0.32, 1) forwards",
        "dropdown-in": "dropdown-in 160ms cubic-bezier(0.23, 1, 0.32, 1) forwards",
        "modal-in": "modal-in 220ms cubic-bezier(0.23, 1, 0.32, 1) forwards",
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
          gap: "0.5rem",
          fontFamily: "var(--font-sans)",
          fontSize: "0.875rem",
          fontWeight: "600",
          lineHeight: "1",
          padding: "0.625rem 1rem",
          borderRadius: "var(--r-md)",
          border: "1px solid transparent",
          cursor: "pointer",
          userSelect: "none",
          whiteSpace: "nowrap",
          touchAction: "manipulation",
          transition:
            "transform 140ms var(--ease-out), background-color 140ms ease, border-color 140ms ease, color 140ms ease, opacity 140ms ease",
          "&:active:not(:disabled)": { transform: "scale(0.97)" },
          "&:disabled": { opacity: "0.55", cursor: "not-allowed" },
        },
        ".btn-primary": {
          backgroundColor: "var(--primary-solid)",
          color: "#FFFFFF",
          borderColor: "var(--primary-solid)",
          "&:hover:not(:disabled)": { backgroundColor: "var(--primary-solid-hover)" },
        },
        ".btn-secondary": {
          backgroundColor: "var(--bg-surface)",
          color: "var(--ink-1)",
          borderColor: "var(--rule-md)",
          "&:hover:not(:disabled)": { backgroundColor: "var(--bg-surface-2)" },
        },
        ".btn-ghost": {
          backgroundColor: "transparent",
          color: "var(--ink-2)",
          "&:hover:not(:disabled)": {
            backgroundColor: "var(--bg-surface-2)",
            color: "var(--ink-1)",
          },
        },
        ".btn-warm": {
          backgroundColor: "var(--primary-solid)",
          color: "#FFFFFF",
          borderColor: "var(--primary-solid)",
          "&:hover:not(:disabled)": { backgroundColor: "var(--primary-solid-hover)" },
        },
        ".btn-danger": {
          backgroundColor: "var(--red-fill)",
          color: "var(--red-text)",
          borderColor: "var(--red-border)",
          "&:hover:not(:disabled)": { filter: "brightness(0.96)" },
        },
        ".btn-sm": {
          padding: "0.4375rem 0.75rem",
          fontSize: "0.75rem",
          borderRadius: "var(--r-sm)",
        },
        ".btn-lg": {
          padding: "0.75rem 1.25rem",
          fontSize: "0.9375rem",
          borderRadius: "var(--r-lg)",
        },
        ".btn-icon": { padding: "0.5rem" },

        ".pill": {
          display: "inline-flex",
          alignItems: "center",
          gap: "0.25rem",
          padding: "0.1875rem 0.5625rem",
          borderRadius: "9999px",
          fontSize: "0.75rem",
          fontWeight: "600",
          lineHeight: "1.2",
          whiteSpace: "nowrap",
          flexShrink: "0",
          border: "1px solid transparent",
        },
        ".pill-dot": {
          width: "6px",
          height: "6px",
          borderRadius: "9999px",
          backgroundColor: "currentColor",
          flexShrink: "0",
        },
        ".pill-blue": {
          backgroundColor: "var(--primary-fill)",
          color: "var(--primary-text)",
          borderColor: "var(--primary-border)",
        },
        ".pill-green": {
          backgroundColor: "var(--green-fill)",
          color: "var(--green-text)",
          borderColor: "var(--green-border)",
        },
        ".pill-amber": {
          backgroundColor: "var(--amber-fill)",
          color: "var(--amber-text)",
          borderColor: "var(--amber-border)",
        },
        ".pill-red": {
          backgroundColor: "var(--red-fill)",
          color: "var(--red-text)",
          borderColor: "var(--red-border)",
        },
        ".pill-sage": {
          backgroundColor: "var(--violet-fill)",
          color: "var(--violet-text)",
          borderColor: "var(--violet-border)",
        },
        ".pill-warm": {
          backgroundColor: "var(--primary-fill)",
          color: "var(--primary-text)",
          borderColor: "var(--primary-border)",
        },
        ".pill-violet": {
          backgroundColor: "var(--violet-fill)",
          color: "var(--violet-text)",
          borderColor: "var(--violet-border)",
        },
        ".pill-info": {
          backgroundColor: "var(--sky-fill)",
          color: "var(--sky-text)",
          borderColor: "var(--sky-border)",
        },

        ".input-field": {
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
          backgroundColor: "var(--bg-surface)",
          border: "1px solid var(--rule-md)",
          borderRadius: "var(--r-md)",
          padding: "0 0.75rem",
          transition: "border-color 140ms ease, box-shadow 140ms ease",
          "&:focus-within": {
            borderColor: "var(--primary)",
            boxShadow: "0 0 0 3px rgba(37, 99, 235, 0.16)",
          },
        },
        ".input-field input, .input-field textarea, .input-field select": {
          width: "100%",
          minWidth: "0",
          border: "none",
          outline: "none",
          backgroundColor: "transparent",
          fontFamily: "var(--font-sans)",
          fontSize: "0.875rem",
          color: "var(--ink-1)",
          padding: "0.625rem 0",
          "&::placeholder": { color: "var(--ink-3)" },
        },
        ".input-label": {
          display: "inline-block",
          fontSize: "0.75rem",
          fontWeight: "600",
          letterSpacing: "0.01em",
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

        ".card": {
          backgroundColor: "var(--bg-surface)",
          border: "1px solid var(--rule)",
          borderRadius: "var(--r-lg)",
          overflow: "hidden",
        },
        ".card-header": {
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          padding: "1rem 1.25rem",
          borderBottom: "1px solid var(--rule)",
        },
        ".card-title": {
          fontFamily: "var(--font-display)",
          fontSize: "1rem",
          fontWeight: "600",
          color: "var(--ink-1)",
          letterSpacing: "-0.01em",
        },
        ".card-subtitle": {
          fontSize: "0.8125rem",
          color: "var(--ink-3)",
          marginTop: "2px",
        },
        ".card-body": { padding: "1.25rem" },
        ".card-footer": {
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          gap: "0.5rem",
          padding: "0.875rem 1.25rem",
          borderTop: "1px solid var(--rule)",
          backgroundColor: "var(--bg-surface-2)",
        },

        ".data-table": { width: "100%", borderCollapse: "collapse" },
        ".data-table thead th": {
          fontSize: "0.75rem",
          fontWeight: "600",
          letterSpacing: "0.02em",
          color: "var(--ink-3)",
          padding: "0.75rem 1rem",
          textAlign: "left",
          backgroundColor: "var(--bg-surface-2)",
          borderBottom: "1px solid var(--rule)",
          whiteSpace: "nowrap",
        },
        ".data-table tbody tr": {
          borderBottom: "1px solid var(--rule)",
          transition: "background-color 120ms ease",
        },
        ".data-table tbody tr:last-child": { borderBottom: "none" },
        ".data-table tbody tr:hover td": {
          backgroundColor: "var(--bg-surface-2)",
        },
        ".data-table tbody td": {
          padding: "0.75rem 1rem",
          fontSize: "0.875rem",
          color: "var(--ink-2)",
          verticalAlign: "middle",
        },
        ".data-table tbody td:first-child": {
          color: "var(--ink-1)",
          fontWeight: "500",
        },

        ".toggle-track": {
          width: "38px",
          height: "20px",
          borderRadius: "9999px",
          backgroundColor: "var(--ink-4)",
          position: "relative",
          cursor: "pointer",
          flexShrink: "0",
          transition: "background-color 180ms ease",
          "&.on": { backgroundColor: "var(--primary-solid)" },
        },
        ".toggle-thumb": {
          position: "absolute",
          top: "2px",
          left: "2px",
          width: "16px",
          height: "16px",
          borderRadius: "9999px",
          backgroundColor: "#FFFFFF",
          boxShadow: "0 1px 2px rgba(0,0,0,0.2)",
          transition: "transform 180ms var(--ease-out)",
          ".on &": { transform: "translateX(18px)" },
        },

        ".skeleton": {
          backgroundSize: "200% 100%",
          animation: "shimmer 1.8s linear infinite",
          borderRadius: "var(--r-md)",
          backgroundImage:
            "linear-gradient(90deg, var(--bg-surface-2) 0%, var(--bg-surface-3) 50%, var(--bg-surface-2) 100%)",
        },
      });

      addUtilities({
        ".bg-paper": { backgroundColor: "var(--bg-paper)" },
        ".bg-surface": { backgroundColor: "var(--bg-surface)" },
        ".bg-surface-2": { backgroundColor: "var(--bg-surface-2)" },
        ".bg-surface-3": { backgroundColor: "var(--bg-surface-3)" },

        ".text-ink-1": { color: "var(--ink-1)" },
        ".text-ink-2": { color: "var(--ink-2)" },
        ".text-ink-3": { color: "var(--ink-3)" },
        ".text-ink-4": { color: "var(--ink-4)" },

        ".border-rule": { borderColor: "var(--rule)" },
        ".border-rule-md": { borderColor: "var(--rule-md)" },

        ".transition-fast": {
          transition:
            "transform 140ms var(--ease-out), background-color 140ms ease, border-color 140ms ease, color 140ms ease, opacity 140ms ease",
        },
        ".transition-base": {
          transition:
            "transform 180ms var(--ease-out), background-color 180ms ease, border-color 180ms ease, color 180ms ease, opacity 180ms ease, box-shadow 180ms ease",
        },
        ".transition-slow": {
          transition:
            "transform 260ms var(--ease-out), background-color 240ms ease, border-color 240ms ease, color 240ms ease, opacity 240ms ease, box-shadow 240ms ease",
        },

        ".scrollbar-none": {
          "scrollbar-width": "none",
          "&::-webkit-scrollbar": { display: "none" },
        },
      });
    },
  ],
};
