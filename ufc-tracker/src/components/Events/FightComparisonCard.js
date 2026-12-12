import React, { useState } from 'react';
import { Star, Crown, ChevronRight } from 'lucide-react';
import styles from '../../styles/Events.module.css';
import { getCountryCode } from '../../utils/countryCodes';
import { formatRecord } from '../../utils/eventHelpers';
import RecentFightsColumn from './RecentFightsColumn';
import {
  getFinishRateBreakdown, getRankLabelForDivision, getP4PRank, STRIKING_STATS, GRAPPLING_STATS,
} from '../../utils/eventsDesktopHelpers';
import MatchupRadar from './MatchupRadar';

const FighterHeader = ({ fighter, favorites, fightDivision }) => {
  const code = fighter?.country ? getCountryCode(fighter.country) : null;
  const rank = getRankLabelForDivision(fighter, fightDivision);
  const p4p = getP4PRank(fighter);
  const isFavorited = (favorites || []).length > 0;

  return (
    <div className={styles.cmpSide}>
      <img
        className={styles.cmpPortrait}
        src={fighter?.image_url || '/static/images/placeholder.jpg'}
        alt={fighter?.name || 'Fighter'}
        onError={(e) => { e.target.src = `https://via.placeholder.com/160x210/1a2338/f5f7fa?text=${fighter?.name?.charAt(0) || '?'}`; }}
      />
      <div className={styles.cmpName}>
        {rank?.isChampion && <Crown className={styles.cmpChampionCrown} size={15} aria-label="Champion" />}
        {isFavorited && <Star className={styles.cmpFavoriteStar} size={13} aria-label="On your list" />}
        <span>{fighter?.name || 'Unknown fighter'}</span>
      </div>
      {fighter?.nickname && <div className={styles.cmpNick}>&quot;{fighter.nickname}&quot;</div>}
      <div className={styles.cmpRec}>
        <span>{formatRecord(fighter)}</span>
        {fighter?.age ? <span>&middot; {fighter.age}</span> : null}
        {code && (
          <img
            className={styles.cmpFlag}
            src={`https://flagcdn.com/w40/${code.toLowerCase()}.png`}
            alt={fighter.country}
            title={fighter.country}
            onError={(e) => { e.target.style.display = 'none'; }}
          />
        )}
      </div>
      {rank && !rank.isChampion && <div className={styles.cmpRank}>{rank.label}</div>}
      {p4p && <div className={styles.cmpRank}>P4P #{p4p}</div>}
    </div>
  );
};

const StatRow = ({ label, f1, f2 }) => (
  <div className={styles.cmpStatRow}>
    <div className={styles.cmpStatValue}>{f1}</div>
    <div className={styles.cmpStatLabel}>{label}</div>
    <div className={styles.cmpStatValueRight}>{f2}</div>
  </div>
);

const METHODS = [
  { key: 'ko', label: 'KO' },
  { key: 'sub', label: 'SUB' },
  { key: 'dec', label: 'DEC' },
  { key: 'other', label: 'Other' },
];

// Percentages sit under the bar rather than inside it, so thin slices never clip
const FinishBar = ({ fighter, view, toneClass }) => {
  const { total, counts } = getFinishRateBreakdown(fighter, view);
  const parts = METHODS.filter((m) => counts[m.key] > 0);
  return (
    <div className={`${styles.finishCol} ${toneClass}`}>
      <div className={styles.finishName}>{fighter.name}</div>
      <div className={styles.finishTotal}>{total} {total === 1 ? 'fight' : 'fights'}</div>
      <div className={styles.finishStack} aria-hidden="true">
        {parts.map((m) => <i key={m.key} className={styles[`finish_${m.key}`]} style={{ flexGrow: counts[m.key] }} />)}
      </div>
      <div className={styles.finishKey}>
        {parts.map((m) => (
          <span key={m.key}>
            <i className={styles[`finish_${m.key}`]} />
            {m.label} {Math.round((counts[m.key] / total) * 100)}% ({counts[m.key]})
          </span>
        ))}
      </div>
    </div>
  );
};

const FightComparisonCard = ({ fight, fightDivision, statScales, onOpenBreakdown }) => {
  const [finishView, setFinishView] = useState('all');
  const f1 = fight.fighter1_data;
  const f2 = fight.fighter2_data;
  if (!f1 || !f2) return <div className={styles.cmpCard}>Fighter data unavailable</div>;

  return (
    <div className={styles.cmpCard}>
      <div className={styles.cmpGrid}>
        <FighterHeader fighter={f1} favorites={fight.fighter1_favorites} fightDivision={fightDivision} />
        <FighterHeader fighter={f2} favorites={fight.fighter2_favorites} fightDivision={fightDivision} />
        <div className={styles.cmpVs}>VS</div>

        <div className={styles.cmpSection}>Bio</div>
        <StatRow label="Height" f1={f1.height ? `${Math.floor(f1.height / 12)}'${f1.height % 12}"` : 'N/A'} f2={f2.height ? `${Math.floor(f2.height / 12)}'${f2.height % 12}"` : 'N/A'} />
        <StatRow label="Reach" f1={f1.reach ? `${f1.reach}"` : 'N/A'} f2={f2.reach ? `${f2.reach}"` : 'N/A'} />

        <div className={styles.radarKey}>
          <span><i className={styles.swatchF1} />{f1.name}</span>
          <span><i className={styles.swatchF2} />{f2.name}</span>
        </div>
        <div className={styles.radarPair}>
          <MatchupRadar title="Striking" stats={STRIKING_STATS} scales={statScales} f1={f1} f2={f2} />
          <MatchupRadar title="Grappling" stats={GRAPPLING_STATS} scales={statScales} f1={f1} f2={f2} />
        </div>

        <div className={styles.cmpFinishHead}>
          <div className={styles.cmpSection}>How fights end</div>
          <div className={styles.cmpSegMiniGroup}>
            {['all', 'wins', 'losses'].map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={finishView === key}
                className={`${styles.cmpSegMini} ${finishView === key ? styles.cmpSegMiniActive : ''}`}
                onClick={() => setFinishView(key)}
              >
                {key === 'all' ? 'All' : key === 'wins' ? 'Wins' : 'Losses'}
              </button>
            ))}
          </div>
        </div>
        <div className={styles.finishPair}>
          <FinishBar fighter={f1} view={finishView} toneClass={styles.toneF1} />
          <FinishBar fighter={f2} view={finishView} toneClass={styles.toneF2} />
        </div>

        <div className={styles.cmpSection}>Last 3 fights</div>
        <div className={styles.cmpRfPair}>
          <RecentFightsColumn fighter={f1} />
          <RecentFightsColumn fighter={f2} />
        </div>

        <button type="button" className={styles.cmpBreakdownLink} onClick={onOpenBreakdown}>
          Full fight breakdown <ChevronRight size={13} />
        </button>
      </div>
    </div>
  );
};

export default FightComparisonCard;
