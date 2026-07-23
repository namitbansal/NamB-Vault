/**
 * Fast in-memory search / filter over unlocked items.
 */
export function filterItems(items, query = {}, collections = []) {
  const q = (query.q || '').trim().toLowerCase();
  const type = query.type || '';
  const collectionId = query.collectionId || '';
  const tag = (query.tag || '').toLowerCase();
  const favoritesOnly = Boolean(query.favoritesOnly);

  return items
    .filter((item) => {
      if (favoritesOnly && !item.favorite) return false;
      if (type && item.type !== type) return false;
      if (collectionId && !(item.collectionIds || []).includes(collectionId)) return false;
      if (tag && !(item.tags || []).some((t) => t.toLowerCase() === tag)) return false;
      if (!q) return true;
      const hay = [
        item.title,
        item.description,
        item.type,
        ...(item.tags || []),
        ...Object.values(item.fields || {}),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    })
    .sort((a, b) => {
      if (query.sort === 'recent' || !query.sort) {
        return (b.updatedAt || '').localeCompare(a.updatedAt || '');
      }
      if (query.sort === 'title') return (a.title || '').localeCompare(b.title || '');
      return 0;
    });
}

export function recentItems(items, limit = 8) {
  return [...items]
    .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
    .slice(0, limit);
}

export function favoriteItems(items) {
  return items.filter((i) => i.favorite);
}

export function collectionStats(items, collections) {
  return collections.map((c) => ({
    ...c,
    count: items.filter((i) => (i.collectionIds || []).includes(c.id)).length,
  }));
}
