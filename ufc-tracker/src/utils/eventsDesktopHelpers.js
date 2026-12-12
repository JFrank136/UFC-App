// src/utils/eventsDesktopHelpers.js
// Desktop-only Events page logic. Kept separate from eventHelpers.js because
// these functions are new for the desktop redesign and have no mobile caller.

// Real fight_history.method values are short codes ("KO", "TKO", "SUB",
// "DEC"), not the long-form strings ("Decision - Unanimous") these patterns
// were originally written to match — confirmed against live data while
// manually verifying this page, where every real decision method is
// literally "DEC". `dec` below matches both forms.
const METHOD_PATTERNS = {
  ko: /ko|tko|knockout/,
  sub: /sub|submission|tap/,
  dec: /dec|decision|unanimous|majority|split/,
};

/**
 * KO-TKO/Submission/Decision percentage breakdown for a fighter, computed
 * directly from fight_history rather than the fighters table's
 * ufc_wins_ko/sub/dec / ufc_losses_ko/sub/dec columns — those columns were
 * found to be stale for at least one fighter during the Events redesign
 * mockup (see the design spec's "Data notes" section), so deriving from the
 * actual fight-by-fight history avoids trusting them.
 *
 * type: 'all' | 'wins' | 'losses'
 */
export const getFinishRateBreakdown = (fighter, type = 'all') => {
  const history = fighter?.fight_history || [];
  let fights = history;
  if (type === 'wins') fights = history.filter((f) => f.result?.toLowerCase() === 'win');
  else if (type === 'losses') fights = history.filter((f) => f.result?.toLowerCase() === 'loss');

  const total = fights.length;
  const countByMethod = (pattern) =>
    fights.filter((f) => f.method?.toLowerCase().match(pattern)).length;

  const ko = countByMethod(METHOD_PATTERNS.ko);
  const sub = countByMethod(METHOD_PATTERNS.sub);
  const dec = countByMethod(METHOD_PATTERNS.dec);
  const share = (count) => (total ? Math.round((count / total) * 100) : 0);

  return {
    ko: share(ko),
    sub: share(sub),
    dec: share(dec),
    total,
    // "other" covers DQs and no-contests, so the counts always add up to total
    counts: { ko, sub, dec, other: Math.max(total - ko - sub - dec, 0) },
  };
};

export const STRIKING_STATS = [
  { key: 'sig_strikes_landed_per_min', label: 'Landed / min', short: 'Landed' },
  { key: 'sig_strikes_absorbed_per_min', label: 'Absorbed / min', short: 'Absorbed', lowerIsBetter: true },
  { key: 'sig_str_defense', label: 'Defense', short: 'Defense', percent: true },
  { key: 'striking_accuracy', label: 'Accuracy', short: 'Accuracy', percent: true },
  { key: 'knockdown_avg', label: 'Knockdown avg', short: 'Knockdowns' },
];

export const GRAPPLING_STATS = [
  { key: 'takedown_avg_per_15min', label: 'Takedowns / 15', short: 'Takedowns' },
  { key: 'takedown_defense', label: 'TD defense', short: 'TD defense', percent: true },
  { key: 'takedown_accuracy', label: 'TD accuracy', short: 'TD accuracy', percent: true },
  { key: 'submission_avg_per_15min', label: 'Subs / 15', short: 'Subs' },
];

/**
 * What a full-length radar spoke stands for, per stat: 100 for percentages,
 * otherwise the highest value among the fighters on this card.
 */
export const getStatScales = (fights) => {
  const fighters = (fights || []).flatMap((f) => [f.fighter1_data, f.fighter2_data]).filter(Boolean);
  return [...STRIKING_STATS, ...GRAPPLING_STATS].reduce((scales, stat) => {
    scales[stat.key] = stat.percent
      ? 100
      : Math.max(...fighters.map((f) => parseFloat(f[stat.key]) || 0), 0.01);
    return scales;
  }, {});
};

const DIVISION_ABBREVIATIONS = {
  'Flyweight': 'FLW',
  'Bantamweight': 'BW',
  'Featherweight': 'FW',
  'Lightweight': 'LW',
  'Welterweight': 'WW',
  'Middleweight': 'MW',
  'Light Heavyweight': 'LHW',
  'Heavyweight': 'HW',
  "Women's Strawweight": 'WSW',
  "Women's Flyweight": 'WFLW',
  "Women's Bantamweight": 'WBW',
  "Women's Featherweight": 'WFW',
};

/**
 * Rank label for a fighter within the context of one specific fight's
 * division. Returns a bare "#N" (or "C" for champion) when the fighter's
 * ranked division matches the fight's division, otherwise appends the
 * division abbreviation (e.g. "#2 FW") so a fighter's rank in some other
 * division isn't shown as if it applied to this fight. Returns null when
 * the fighter has no divisional ranking (a pound-for-pound-only ranking
 * does not count).
 */
export const getRankLabelForDivision = (fighter, fightDivision) => {
  const divisional = (fighter?.rankings || []).find(
    (r) => !r.division?.toLowerCase().includes('pound-for-pound')
  );
  if (!divisional) return null;

  const isChampion = divisional.rank === 'C';
  const rankText = isChampion ? 'C' : `#${divisional.rank}`;
  const sameDivision = fightDivision && divisional.division === fightDivision;
  const abbr = DIVISION_ABBREVIATIONS[divisional.division];

  return {
    isChampion,
    label: sameDivision || !abbr ? rankText : `${rankText} ${abbr}`,
  };
};

/**
 * Parses a fighters.sig_strikes_by_position / sig_strikes_by_target value
 * (e.g. { head: "565 (59%)", body: "246 (26%)", leg: "143 (15%)" }) into an
 * ordered array of { label, count, pct } for the requested keys. Missing
 * field or missing key both come back as { count: 0, pct: 0 } rather than
 * throwing, since this data is sparser than the rest of the fighters row.
 */
export const getStrikePlacement = (fighter, field, labels) => {
  const raw = fighter?.[field] || {};
  return labels.map(({ key, label }) => {
    const value = raw[key];
    const match = value ? String(value).match(/(\d+)\s*\((\d+)%\)/) : null;
    return {
      label,
      count: match ? parseInt(match[1], 10) : 0,
      pct: match ? parseInt(match[2], 10) : 0,
    };
  });
};

export const POSITION_LABELS = [
  { key: 'standing', label: 'Standing' },
  { key: 'clinch', label: 'Clinch' },
  { key: 'ground', label: 'Ground' },
];

export const TARGET_LABELS = [
  { key: 'head', label: 'Head' },
  { key: 'body', label: 'Body' },
  { key: 'leg', label: 'Leg' },
];

const isPoundForPound = (ranking) => ranking.division?.toLowerCase().includes('pound-for-pound');

export const getP4PRank = (fighter) => (fighter?.rankings || []).find(isPoundForPound)?.rank ?? null;

/** "KO · R2 4:05 · Oct 25" for a fight_history row; missing parts are skipped. */
export const formatFightMeta = (fight) => {
  const method = fight.method?.replace(/\([^)]*\)/g, '').trim() || 'N/A';
  const ending = fight.round ? `R${fight.round}${fight.time ? ` ${fight.time}` : ''}` : '';
  const month = fight.fight_date
    ? new Date(`${fight.fight_date}T00:00:00`).toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
    : '';
  return [method, ending, month].filter(Boolean).join(' \u00b7 ');
};

