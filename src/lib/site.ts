export const site = {
  name: 'Matinfo Tech',
  tagline: 'Engineering software that makes a difference.',
  description: 'Open-source developer tools, privacy-first AI and modern web technologies.',
  identity: 'Independent software engineering, Switzerland',
  github: 'https://github.com/matinfo-tech',
  email: 'dev@matinfo.tech',
} as const;

export const principles = [
  {
    title: 'Privacy by design',
    text: 'Treat data protection and security as engineering requirements, not afterthoughts.',
  },
  {
    title: 'Simplicity matters',
    text: 'Prefer focused solutions, clear interfaces and minimal complexity.',
  },
  {
    title: 'Developer experience',
    text: 'Make software intuitive to use, integrate and maintain.',
  },
] as const;

export const channelLabels = {
  npm: 'npm',
  pypi: 'PyPI',
  vscode: 'VS Code Marketplace',
  openvsx: 'Open VSX',
  homebrew: 'Homebrew',
} as const;

export const statusLabels = {
  stable: null,
  beta: 'Beta',
  'source-only': 'Build from source',
} as const;
