export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        sjsu: {
          blue: "#0055A2",
          gold: "#E5A823",
          gray: "#939597",
          lightgray: "#D2D2D2",
          darkgray: "#666666",
        },
        primary: {
          50: "#e6f0fa",
          100: "#b3d1f0",
          200: "#80b3e6",
          300: "#4d94db",
          400: "#2677c7",
          500: "#0055A2",
          600: "#004a8c",
          700: "#003d73",
          800: "#002f59",
          900: "#001f3d",
        },
        gold: {
          50: "#fdf6e3",
          100: "#faeabb",
          200: "#f5d47a",
          300: "#f0c04a",
          400: "#e9b02e",
          500: "#E5A823",
          600: "#c9921d",
          700: "#a87918",
          800: "#865f12",
          900: "#63460d",
        },
      },
      backgroundImage: {
        "sjsu-gradient": "linear-gradient(135deg, #0055A2 0%, #003d73 50%, #E5A823 100%)",
      },
    },
  },
  plugins: [],
};
