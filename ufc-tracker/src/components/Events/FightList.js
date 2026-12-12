import React, { useState, useEffect, useRef } from 'react';
import { ChevronRight, ChevronDown, ChevronUp, Star } from 'lucide-react';
import styles from '../../styles/Events.module.css';
import { formatRecord, getDivisionFromWeight } from '../../utils/eventHelpers';
import { getStatScales, getRankLabelForDivision } from '../../utils/eventsDesktopHelpers';
import FightComparisonCard from './FightComparisonCard';
import FightBreakdownPanel from './FightBreakdownPanel';

// UFC.com images are full-body cutouts, so the CSS zooms to the head.
// Falls back to an initial when there is no photo or no fighter profile.
const HeadShot = ({ src, name }) => {
  const [failed, setFailed] = useState(false);
  return (
    <span className={styles.desktopFightRowAvatar}>
      {src && !failed
        ? <img src={src} alt="" onError={() => setFailed(true)} />
        : <span aria-hidden="true">{name?.charAt(0) || '?'}</span>}
    </span>
  );
};

// One corner of a list row; the second corner is mirrored by CSS
const RowSide = ({ data, name, division, isFavorite, mirrored }) => {
  const rank = data ? getRankLabelForDivision(data, division) : null;
  return (
    <span className={`${styles.faceSide} ${mirrored ? styles.faceSideRight : ''}`}>
      <HeadShot src={data?.image_url} name={name} />
      <span className={styles.faceText}>
        <span className={styles.faceName}>{name}</span>
        {data && (
          <span className={styles.faceMeta}>
            <span>{formatRecord(data)}</span>
            {rank && <span className={styles.faceRank}>{rank.isChampion ? 'Champion' : rank.label}</span>}
            {isFavorite && <Star className={styles.cmpFavoriteStar} size={11} aria-label="On your list" />}
          </span>
        )}
      </span>
    </span>
  );
};

/**
 * One card section's bouts, each opening its comparison in place. Used by both the
 * desktop pane and the phone event card; give it a `key` per event and section so
 * an open fight does not carry over.
 */
const FightList = ({ fights, allFights }) => {
  const [selectedFightId, setSelectedFightId] = useState(null);
  const [showBreakdown, setShowBreakdown] = useState(false);
  const openRowRef = useRef(null);

  const toggleFight = (id, row) => {
    openRowRef.current = row;
    setSelectedFightId(id === selectedFightId ? null : id);
    setShowBreakdown(false);
  };

  // Closing from the bottom of a long card would otherwise leave the list off-screen
  const closeFight = () => toggleFight(selectedFightId, openRowRef.current);

  // Opening or closing a card shifts the list, so keep the row that was acted on in view
  useEffect(() => {
    const row = openRowRef.current;
    if (!row) return;
    row.scrollIntoView?.({ block: 'nearest' });

    // A stuck row already counts as "in view", so also bring the top of its card back below it
    const detail = selectedFightId && row.nextElementSibling;
    if (detail) {
      const hidden = detail.getBoundingClientRect().top - row.offsetHeight;
      if (hidden < 0) window.scrollBy(0, hidden);
    }
  }, [selectedFightId, showBreakdown]);

  const statScales = getStatScales(allFights);

  return (
    <div className={styles.fightList}>
      {fights.map((fight) => {
        const f1 = fight.fighter1_data;
        const f2 = fight.fighter2_data;
        // A fighter with no profile must not hide the bout
        const name1 = f1?.name || fight.fighter1;
        const name2 = f2?.name || fight.fighter2;
        const isOpen = fight.id === selectedFightId;
        const Chevron = isOpen ? ChevronDown : ChevronRight;
        const division = getDivisionFromWeight(fight.weight_class, f1, f2);
        return (
          <React.Fragment key={fight.id}>
            <button
              type="button"
              className={`${styles.desktopFightRow} ${isOpen ? styles.desktopFightRowSelected : ''}`}
              aria-expanded={isOpen}
              onClick={(e) => toggleFight(fight.id, e.currentTarget)}
            >
              <RowSide data={f1} name={name1} division={division} isFavorite={(fight.fighter1_favorites || []).length > 0} />
              <span className={styles.faceMid}>
                <span>{division === 'Unknown' ? '' : division}</span>
                <span className={styles.desktopFightRowTag}>{fight.card_section || ''}</span>
              </span>
              <RowSide data={f2} name={name2} division={division} isFavorite={(fight.fighter2_favorites || []).length > 0} mirrored />
              <Chevron className={styles.desktopFightRowChevron} size={14} />
            </button>

            {isOpen && (
              <div className={styles.desktopFightDetail}>
                {showBreakdown ? (
                  <FightBreakdownPanel fight={fight} onBack={() => setShowBreakdown(false)} />
                ) : (
                  <FightComparisonCard
                    fight={fight}
                    fightDivision={division}
                    statScales={statScales}
                    onOpenBreakdown={() => setShowBreakdown(true)}
                  />
                )}
                <button type="button" className={styles.desktopCollapse} onClick={closeFight}>
                  <ChevronUp size={14} /> Close fight
                </button>
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export default FightList;
