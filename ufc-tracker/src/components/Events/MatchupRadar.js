import React from 'react';
import styles from '../../styles/Events.module.css';

const CX = 160;
const CY = 118;
const RADIUS = 80;

const toNumber = (value) => {
  const n = parseFloat(value);
  return Number.isFinite(n) ? n : null;
};

const format = (stat, value) => {
  if (value === null) return 'N/A';
  return stat.percent ? `${Math.round(value)}%` : value.toFixed(2);
};

// "56% 954/1715" carries the landed/attempted counts after the percentage
const attempts = (value) => String(value ?? '').match(/\d+\/\d+/)?.[0];

const Value = ({ stat, fighter, value, className }) => (
  <span className={className}>
    {format(stat, value)}
    {attempts(fighter[stat.key]) && <small className={styles.radarCount}>{attempts(fighter[stat.key])}</small>}
  </span>
);

// Which side of a row to emphasise; nothing when tied or missing
const better = (stat, a, b) => {
  if (a === null || b === null || a === b) return [false, false];
  const aWins = stat.lowerIsBetter ? a < b : a > b;
  return [aWins, !aWins];
};

/**
 * Radar of two fighters over a set of stats, with the exact numbers underneath.
 * Further from the centre is always better, so "lower is better" stats are inverted.
 */
const MatchupRadar = ({ title, stats, scales, f1, f2 }) => {
  const point = (i, r) => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / stats.length;
    return [CX + Math.cos(angle) * r, CY + Math.sin(angle) * r];
  };
  const ring = (share) => stats.map((_, i) => point(i, RADIUS * share).join(',')).join(' ');
  const shape = (fighter) => stats.map((stat, i) => {
    const value = toNumber(fighter[stat.key]);
    let share = value === null ? 0 : Math.min(value / scales[stat.key], 1);
    if (stat.lowerIsBetter && value !== null) share = 1 - share;
    return point(i, RADIUS * Math.max(share, 0.04)).join(',');
  }).join(' ');

  return (
    <div className={styles.radarBlock}>
      <div className={styles.cmpSection}>{title}</div>
      <svg className={styles.radar} viewBox="-40 0 400 236" role="img" aria-label={`${title} comparison`}>
        {[1, 0.66, 0.33].map((share) => <polygon key={share} points={ring(share)} className={styles.radarRing} />)}
        <polygon points={shape(f1)} className={styles.radarShape} />
        <polygon points={shape(f2)} className={styles.radarShapeAlt} />
        {stats.map((stat, i) => {
          const [x, y] = point(i, RADIUS + 14);
          const anchor = Math.abs(x - CX) < 10 ? 'middle' : x > CX ? 'start' : 'end';
          return <text key={stat.key} x={x} y={y} textAnchor={anchor} className={styles.radarLabel}>{stat.short}</text>;
        })}
      </svg>
      {stats.map((stat) => {
        const a = toNumber(f1[stat.key]);
        const b = toNumber(f2[stat.key]);
        const [aWins, bWins] = better(stat, a, b);
        return (
          <div key={stat.key} className={styles.radarRow}>
            <Value stat={stat} fighter={f1} value={a} className={aWins ? styles.statBest : bWins ? styles.statWorse : ''} />
            <span className={styles.cmpStatLabel}>{stat.label}{stat.lowerIsBetter ? ' (lower is better)' : ''}</span>
            <Value stat={stat} fighter={f2} value={b} className={bWins ? styles.statBest : aWins ? styles.statWorse : ''} />
          </div>
        );
      })}
    </div>
  );
};

export default MatchupRadar;
