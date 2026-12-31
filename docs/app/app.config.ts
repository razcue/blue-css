export default defineAppConfig({
  header: {
    title: 'Blue CSS',
  },
  github: {
    url: 'https://github.com/razcue/blue-css',
    branch: 'master',
    rootDir: 'docs',
  },
  // Colours come from app/app.css (the palette of https://razcue.github.io); slate neutrals match its text.
  ui: {
    colors: {
      primary: 'sky',
      neutral: 'slate',
    },
  },
})
