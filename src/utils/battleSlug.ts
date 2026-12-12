/** Shared by the app, sitemap and text exports. Input is a decoded battle name. */
export function getBattleSlug({ id, name }: { id: number; name: string }): string {
  const slug = name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/-+$/, '');
  return `${id}-${slug}`;
}
