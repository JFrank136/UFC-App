import { mergeFavoritesByFighter, filterFavorites } from './favoritesHelpers';

const row = (id, fighterId, priority, name) => ({ id, fighter_id: fighterId, priority, name });

const rows = [
  row('a', 'kav', 'favorite', 'LONE’ER Kavanagh'),
  row('b', 'tom', 'favorite', 'Tommy Mcmillen'),
  row('c', 'kav', 'interested', 'LONE’ER Kavanagh'),
  row('d', 'jir', 'interested', 'Jiří Procházka'),
];

describe('mergeFavoritesByFighter', () => {
  test('returns one entry per fighter', () => {
    const merged = mergeFavoritesByFighter(rows);
    expect(merged.map(f => f.fighter_id)).toEqual(['kav', 'tom', 'jir']);
  });

  test('favorite wins over interested regardless of row order', () => {
    const merged = mergeFavoritesByFighter([rows[2], rows[0]]);
    expect(merged).toHaveLength(1);
    expect(merged[0]).toMatchObject({ id: 'a', priority: 'favorite' });
  });
});

describe('filterFavorites', () => {
  const merged = mergeFavoritesByFighter(rows);
  const names = (priority, query) => filterFavorites(merged, priority, query).map(f => f.name);

  test('filters by priority', () => {
    expect(names('favorite', '')).toEqual(['LONE’ER Kavanagh', 'Tommy Mcmillen']);
    expect(names('interested', '')).toEqual(['Jiří Procházka']);
    expect(names('all', '')).toHaveLength(3);
  });

  test('matches names by substring, ignoring case', () => {
    expect(names('all', 'Kavana')).toEqual(['LONE’ER Kavanagh']);
  });

  test('ignores accents and apostrophe style', () => {
    expect(names('all', 'prochazka')).toEqual(['Jiří Procházka']);
    expect(names('all', "lone'er")).toEqual(['LONE’ER Kavanagh']);
    expect(names('all', 'loneer')).toEqual(['LONE’ER Kavanagh']);
  });
});
