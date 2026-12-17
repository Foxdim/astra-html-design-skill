module.exports = {
  darkMode: ['selector', '[data-theme="dark"]'],
  content: { relative: true, files: ['./index.html'] },
  theme: {
    extend: {
      colors: {
        harbor: 'var(--accent)', ink: 'var(--text)', muted: 'var(--secondary)',
        paper: 'var(--page)', line: 'var(--edge)', selection: 'var(--selected)',
        surface: 'var(--surface)', 'on-harbor': 'var(--on-accent)',
      },
    },
  },
};
