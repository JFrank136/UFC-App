import { getFinishRateBreakdown, getRankLabelForDivision, getStrikePlacement, getStatScales, getP4PRank, formatFightMeta } from './eventsDesktopHelpers';

describe('getFinishRateBreakdown', () => {
  // Regression test for the real data bug found during the Events redesign
  // mockup: fighters.ufc_losses_dec was stale (read 0) for a fighter whose
  // actual UFC losses were all decisions. Deriving from fight_history
  // directly, as this function does, can't go stale the same way.
  //
  // Method values here are the real short codes fight_history.method
  // actually stores ("KO", "TKO", "SUB", "DEC") — an earlier version of this
  // fixture used long-form strings like "Decision - Unanimous", which masked
  // a real bug where the "dec" pattern didn't match the literal "DEC" the
  // live app actually renders (caught by manual verification, not by this
  // test, until this fixture was corrected to match real data).
  const fightHistory = [
    { result: 'win', method: 'TKO' },
    { result: 'win', method: 'SUB' },
    { result: 'win', method: 'TKO' },
    { result: 'win', method: 'DEC' },
    { result: 'win', method: 'DEC' },
    { result: 'win', method: 'KO' },
    { result: 'loss', method: 'DEC' },
    { result: 'loss', method: 'DEC' },
    { result: 'loss', method: 'DEC' },
  ];
  const fighter = { fight_history: fightHistory };

  test('"all" breaks down every fight', () => {
    const result = getFinishRateBreakdown(fighter, 'all');
    expect(result).toEqual({ ko: 33, sub: 11, dec: 56, total: 9, counts: { ko: 3, sub: 1, dec: 5, other: 0 } });
  });

  test('"wins" breaks down only wins', () => {
    const result = getFinishRateBreakdown(fighter, 'wins');
    expect(result).toEqual({ ko: 50, sub: 17, dec: 33, total: 6, counts: { ko: 3, sub: 1, dec: 2, other: 0 } });
  });

  test('"losses" breaks down only losses — all three are decisions', () => {
    const result = getFinishRateBreakdown(fighter, 'losses');
    expect(result).toEqual({ ko: 0, sub: 0, dec: 100, total: 3, counts: { ko: 0, sub: 0, dec: 3, other: 0 } });
  });

  test('returns all zeros when the fighter has no fight_history', () => {
    expect(getFinishRateBreakdown({}, 'all')).toEqual({ ko: 0, sub: 0, dec: 0, total: 0, counts: { ko: 0, sub: 0, dec: 0, other: 0 } });
  });

  test('returns all zeros when the requested type has no fights', () => {
    const noLosses = { fight_history: [{ result: 'win', method: 'TKO' }] };
    expect(getFinishRateBreakdown(noLosses, 'losses')).toEqual({ ko: 0, sub: 0, dec: 0, total: 0, counts: { ko: 0, sub: 0, dec: 0, other: 0 } });
  });
});

describe('getRankLabelForDivision', () => {
  test('returns a bare rank when the fighter\'s ranked division matches the fight\'s division', () => {
    const fighter = { rankings: [{ division: 'Featherweight', rank: '2' }] };
    expect(getRankLabelForDivision(fighter, 'Featherweight')).toEqual({ isChampion: false, label: '#2' });
  });

  test('appends the division abbreviation when it differs from the fight\'s division', () => {
    const fighter = { rankings: [{ division: 'Featherweight', rank: '2' }] };
    expect(getRankLabelForDivision(fighter, 'Lightweight')).toEqual({ isChampion: false, label: '#2 FW' });
  });

  test('marks a champion', () => {
    const fighter = { rankings: [{ division: 'Lightweight', rank: 'C' }] };
    expect(getRankLabelForDivision(fighter, 'Lightweight')).toEqual({ isChampion: true, label: 'C' });
  });

  test('ignores a pound-for-pound ranking and returns null when there is no divisional rank', () => {
    const fighter = { rankings: [{ division: "Men's Pound-for-Pound", rank: '5' }] };
    expect(getRankLabelForDivision(fighter, 'Lightweight')).toBeNull();
  });

  test('returns null when the fighter has no rankings', () => {
    expect(getRankLabelForDivision({ rankings: [] }, 'Lightweight')).toBeNull();
    expect(getRankLabelForDivision({}, 'Lightweight')).toBeNull();
  });
});

describe('getStrikePlacement', () => {
  test('parses "count (pct%)" strings for each requested key', () => {
    const fighter = {
      sig_strikes_by_target: { head: '565 (59%)', body: '246 (26%)', leg: '143 (15%)' }
    };
    const result = getStrikePlacement(fighter, 'sig_strikes_by_target', [
      { key: 'head', label: 'Head' },
      { key: 'body', label: 'Body' },
      { key: 'leg', label: 'Leg' },
    ]);
    expect(result).toEqual([
      { label: 'Head', count: 565, pct: 59 },
      { label: 'Body', count: 246, pct: 26 },
      { label: 'Leg', count: 143, pct: 15 },
    ]);
  });

  test('returns zeros for a missing field or missing key', () => {
    expect(getStrikePlacement({}, 'sig_strikes_by_target', [{ key: 'head', label: 'Head' }]))
      .toEqual([{ label: 'Head', count: 0, pct: 0 }]);

    const partial = { sig_strikes_by_position: { standing: '100 (80%)' } };
    expect(getStrikePlacement(partial, 'sig_strikes_by_position', [
      { key: 'standing', label: 'Standing' },
      { key: 'clinch', label: 'Clinch' },
    ])).toEqual([
      { label: 'Standing', count: 100, pct: 80 },
      { label: 'Clinch', count: 0, pct: 0 },
    ]);
  });
});

describe('getStatScales', () => {
  test('scales rate stats to the highest on the card and keeps percentages out of 100', () => {
    const fights = [
      { fighter1_data: { knockdown_avg: 6.5, sig_str_defense: '39%' }, fighter2_data: { knockdown_avg: '0.5' } },
      { fighter1_data: null, fighter2_data: { knockdown_avg: 1 } },
    ];
    const scales = getStatScales(fights);
    expect(scales.knockdown_avg).toBe(6.5);
    expect(scales.sig_str_defense).toBe(100);
  });

  test('never returns a zero scale, so radar points stay finite', () => {
    expect(getStatScales([]).submission_avg_per_15min).toBeGreaterThan(0);
  });
});

describe('getP4PRank', () => {
  test('returns the pound-for-pound rank alongside a divisional one', () => {
    const fighter = { rankings: [{ division: 'Heavyweight', rank: '3' }, { division: "Men's Pound-for-Pound", rank: '11' }] };
    expect(getP4PRank(fighter)).toBe('11');
  });

  test('is null without a pound-for-pound ranking', () => {
    expect(getP4PRank({ rankings: [{ division: 'Heavyweight', rank: '3' }] })).toBeNull();
    expect(getP4PRank({})).toBeNull();
  });
});

describe('formatFightMeta', () => {
  test('includes method, round, time and month', () => {
    expect(formatFightMeta({ method: 'KO (Punch)', round: 2, time: '4:05', fight_date: '2025-10-11' }))
      .toBe('KO \u00b7 R2 4:05 \u00b7 Oct 25');
  });

  test('leaves out whatever is missing', () => {
    expect(formatFightMeta({ method: 'DEC', round: null, time: null })).toBe('DEC');
    expect(formatFightMeta({})).toBe('N/A');
  });
});

