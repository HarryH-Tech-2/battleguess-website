// Only publish translations when the main article and metadata are available.
export const translatedGuides = [
  'greatest-military-commanders-of-all-time',
  '10-most-decisive-battles-in-history',
  'world-war-ii-turning-points',
  'ancient-rome-vs-ancient-greece-military-comparison',
];

export function isTranslated(path: string) {
  return path === '/' || path === '/leaderboard' || path === '/modes' || /^\/modes\/(daily|classic|campaign|challenge|reverse-year|map)$/.test(path)
    || path === '/guides' || translatedGuides.some(slug => path === '/guides/' + slug);
}

export function languagePath(path: string, language: string) {
  if (language === 'en') return path;
  return '/' + language + path.replace(/^\/(?=[?#]|$)/, '');
}
