import { setFavoriteStatus, getFavoriteStatuses } from './fighters';
import supabase from './supabaseClient';

// In-memory stand-in for the user_favorites table
jest.mock('./supabaseClient', () => {
  const db = { rows: [], nextId: 1 };

  const from = () => {
    const filters = [];
    let run = (matches) => ({ data: matches.map(row => ({ ...row })), error: null });
    const query = {
      select: () => query,
      eq: (column, value) => { filters.push(row => row[column] === value); return query; },
      in: (column, values) => { filters.push(row => values.includes(row[column])); return query; },
      insert: (newRows) => {
        run = () => {
          newRows.forEach(row => db.rows.push({ id: `new${db.nextId++}`, ...row }));
          return { error: null };
        };
        return query;
      },
      update: (changes) => {
        run = (matches) => { matches.forEach(row => Object.assign(row, changes)); return { error: null }; };
        return query;
      },
      delete: () => {
        run = (matches) => { db.rows = db.rows.filter(row => !matches.includes(row)); return { error: null }; };
        return query;
      },
      then: (resolve, reject) =>
        Promise.resolve(run(db.rows.filter(row => filters.every(f => f(row))))).then(resolve, reject),
    };
    return query;
  };

  return { __esModule: true, default: { db, from } };
});

const saved = () => supabase.db.rows.map(r => `${r.fighter_id}:${r.priority}`);
const select = (priority) =>
  setFavoriteStatus({ fighterName: 'Kav', fighter_id: 'kav', group: 'Jared', priority });
const seed = (...rows) => {
  supabase.db.rows = rows.map(([fighter_id, priority], i) =>
    ({ id: `r${i}`, fighter_id, priority, user: 'Jared' }));
};

beforeEach(() => seed(['tom', 'favorite']));

describe('setFavoriteStatus', () => {
  test('adds a fighter who is not saved yet', async () => {
    await select('interested');
    expect(saved()).toEqual(['tom:favorite', 'kav:interested']);
  });

  test('the latest selection replaces the previous one, in both directions', async () => {
    await select('favorite');
    await select('interested');
    expect(saved()).toEqual(['tom:favorite', 'kav:interested']);
    await select('favorite');
    expect(saved()).toEqual(['tom:favorite', 'kav:favorite']);
  });

  test('selecting the same level twice leaves one entry', async () => {
    await select('favorite');
    await select('favorite');
    expect(saved()).toEqual(['tom:favorite', 'kav:favorite']);
  });

  test('collapses leftover duplicate rows into the selection', async () => {
    seed(['kav', 'favorite'], ['kav', 'interested']);
    await select('interested');
    expect(saved()).toEqual(['kav:interested']);
  });

  test('null removes the fighter entirely and nobody else', async () => {
    seed(['kav', 'favorite'], ['kav', 'interested'], ['tom', 'favorite']);
    await select(null);
    expect(saved()).toEqual(['tom:favorite']);
  });
});

describe('getFavoriteStatuses', () => {
  test('maps fighter id to level, favorite winning', async () => {
    seed(['kav', 'favorite'], ['kav', 'interested'], ['tom', 'interested']);
    await expect(getFavoriteStatuses('Jared')).resolves.toEqual({ kav: 'favorite', tom: 'interested' });
  });
});
