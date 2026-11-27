export default {
  // relative: las rutas se resuelven desde esta carpeta, no desde donde se lance el comando
  content: { relative: true, files: ["./index.html", "./src/**/*.{js,jsx}"] },
  theme: {
    extend: {
      // Identidad visual compartida con el login y el panel de administración
      colors: {
        brand: {
          ink: "#2E2A3B", // texto principal
          muted: "#6D6877", // texto secundario
          peach: "#FDAB8F", // durazno (acento principal)
          "peach-deep": "#fb9a76",
          "peach-soft": "#FFD9C9",
          cream: "#FFF4EE",
          sky: "#8FE2FD", // celeste
          "sky-soft": "#DDF5FD",
          mist: "#F3F6F8",
          line: "#EEE7E3",
          alert: "#8A3B22",
          // Nombres anteriores, mapeados a la paleta nueva
          beige: "#FFF8F5",
          black: "#2E2A3B",
          taupe: "#FDAB8F",
          sand: "#EEE7E3",
          accent: "#FDAB8F",
        },
      },
      fontFamily: {
        // Tienda: Montserrat para textos y títulos (estilo sans geométrico tipo Fashion Nova)
        sans: ["'Montserrat'", "system-ui", "sans-serif"],
        display: ["'Montserrat'", "system-ui", "sans-serif"],
        // font-serif se usaba para títulos: usa la misma tipografía de títulos
        serif: ["'Montserrat'", "system-ui", "sans-serif"],
        // Solo el logo conserva su tipografía propia
        logo: ["'Bricolage Grotesque'", "'Montserrat'", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 30px 80px -30px rgba(46,42,59,0.35)",
        peach: "0 12px 24px -10px rgba(253,171,143,0.9)",
      },
    },
  },
  plugins: [],
}
