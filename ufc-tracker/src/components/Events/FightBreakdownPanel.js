import React from 'react';
import { ArrowLeft } from 'lucide-react';
import styles from '../../styles/Events.module.css';
import RecentFightsColumn from './RecentFightsColumn';
import { getStrikePlacement, POSITION_LABELS, TARGET_LABELS } from '../../utils/eventsDesktopHelpers';

const SILHOUETTE_SHAPES = [
  { tag: 'circle', props: { cx: 30, cy: 14, r: 11 } },
  { tag: 'rect', props: { x: 12, y: 28, width: 36, height: 44, rx: 8 } },
  { tag: 'rect', props: { x: 2, y: 30, width: 10, height: 34, rx: 5 } },
  { tag: 'rect', props: { x: 48, y: 30, width: 10, height: 34, rx: 5 } },
  { tag: 'rect', props: { x: 14, y: 72, width: 14, height: 58, rx: 6 } },
  { tag: 'rect', props: { x: 32, y: 72, width: 14, height: 58, rx: 6 } },
];

// Maps each silhouette shape above to the target-placement region it
// represents, so its fill-opacity can reflect that region's share of
// total strikes (darker = more concentrated), matching the reference
// UFC.com "sig. str. by target" graphic.
const SHAPE_REGION_INDEX = [0, 1, 1, 1, 2, 2]; // head, body, body, body (torso+arms), leg, leg

const BodySilhouette = ({ targetPlacement, fillClass }) => (
  <svg viewBox="0 0 60 150" aria-hidden="true">
    <g className={styles.silBase}>
      {SILHOUETTE_SHAPES.map((shape, i) => React.createElement(shape.tag, { key: i, ...shape.props }))}
    </g>
    <g className={fillClass}>
      {SILHOUETTE_SHAPES.map((shape, i) => {
        const region = targetPlacement[SHAPE_REGION_INDEX[i]];
        const opacity = Math.max((region?.pct || 0) / 100, 0.08);
        return React.createElement(shape.tag, { key: i, ...shape.props, fillOpacity: opacity });
      })}
    </g>
  </svg>
);

// Both fighters share one label column, so their percentages sit side by side
const PositionCompare = ({ f1, f2 }) => {
  const left = getStrikePlacement(f1, 'sig_strikes_by_position', POSITION_LABELS);
  const right = getStrikePlacement(f2, 'sig_strikes_by_position', POSITION_LABELS);
  return (
    <div className={styles.placementWrap}>
      {left.map((item, i) => (
        <div key={item.label} className={styles.placementRow}>
          <div className={`${styles.placementBar} ${styles.placementBarLeft}`}>
            <div className={styles.placementBarFill} style={{ width: `${item.pct}%` }} />
          </div>
          <b className={styles.placementPctLeft}>{item.pct}%</b>
          <span className={styles.placementLabel}>{item.label}</span>
          <b>{right[i].pct}%</b>
          <div className={styles.placementBar}>
            <div className={styles.placementBarFillAlt} style={{ width: `${right[i].pct}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
};

const TargetCompare = ({ f1, f2 }) => {
  const left = getStrikePlacement(f1, 'sig_strikes_by_target', TARGET_LABELS);
  const right = getStrikePlacement(f2, 'sig_strikes_by_target', TARGET_LABELS);
  return (
    <div className={styles.targetCompare}>
      <BodySilhouette targetPlacement={left} fillClass={styles.silFillGold} />
      <div>
        {left.map((item, i) => (
          <div key={item.label} className={styles.targetRow}>
            <span className={styles.targetCount}>{item.count}</span>
            <span className={styles.targetPct}>{item.pct}%</span>
            <span className={styles.targetRegion}>{item.label}</span>
            <span className={styles.targetPct}>{right[i].pct}%</span>
            <span className={styles.targetCount}>{right[i].count}</span>
          </div>
        ))}
      </div>
      <BodySilhouette targetPlacement={right} fillClass={styles.silFillPersonal} />
    </div>
  );
};

const FightBreakdownPanel = ({ fight, onBack }) => {
  const f1 = fight.fighter1_data;
  const f2 = fight.fighter2_data;
  if (!f1 || !f2) return null;

  return (
    <div className={styles.cmpCard}>
      <button type="button" className={styles.breakdownBack} onClick={onBack}>
        <ArrowLeft size={14} /> Back to comparison
      </button>
      <div className={styles.cmpGrid}>
        <div className={styles.cmpName}>{f1.name}</div>
        <div className={styles.cmpName}>{f2.name}</div>

        <div className={styles.cmpSection}>Where strikes land · position</div>
        <PositionCompare f1={f1} f2={f2} />

        <div className={styles.cmpSection}>Where strikes land · target</div>
        <TargetCompare f1={f1} f2={f2} />

        <div className={styles.cmpSection}>Last 5 fights</div>
        <div className={styles.cmpRfPair}>
          <RecentFightsColumn fighter={f1} limit={5} />
          <RecentFightsColumn fighter={f2} limit={5} />
        </div>
      </div>
    </div>
  );
};

export default FightBreakdownPanel;
