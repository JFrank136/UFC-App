// Helpers for the Favorites page

/**
 * One entry per fighter. If user_favorites somehow holds both levels,
 * "favorite" wins (same rule as the Search page).
 */
export const mergeFavoritesByFighter = (rows) => {
  const byFighter = new Map();

  rows.forEach(row => {
    const seen = byFighter.get(row.fighter_id);
    if (!seen || row.priority === 'favorite') byFighter.set(row.fighter_id, row);
  });

  return [...byFighter.values()];
};

// "Jiří" matches "jiri"; "LONE’ER" matches "lone'er" and "loneer"
const normalizeName = (value) =>
  (value || '')
    .normalize('NFD')
    .replace(/[̀-ͯ'’]/g, '')
    .toLowerCase()
    .trim();

export const filterFavorites = (favorites, priority, searchTerm) => {
  const query = normalizeName(searchTerm);

  return favorites.filter(f =>
    (priority === 'all' || f.priority === priority) &&
    (!query || normalizeName(f.name || f.fighter).includes(query))
  );
};
