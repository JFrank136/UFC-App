import React from 'react';
import styles from '../../styles/Events.module.css';
import { getRecentFights } from '../../utils/eventHelpers';
import { formatFightMeta } from '../../utils/eventsDesktopHelpers';

const RecentFightsColumn = ({ fighter, limit = 3 }) => {
  const recentFights = getRecentFights(fighter, limit);
  return (
    <div className={styles.cmpRfCol}>
      {recentFights.map((fight, i) => (
        <div key={i} className={styles.cmpRfItem}>
          <div className={`${styles.cmpRfChip} ${fight.result?.toLowerCase() === 'win' ? styles.cmpRfChipWin : styles.cmpRfChipLoss}`}>
            {fight.result?.charAt(0)?.toUpperCase() || '?'}
          </div>
          <div>
            <div className={styles.cmpRfOpp}>{fight.opponent}</div>
            <div className={styles.cmpRfMeta}>{formatFightMeta(fight)}</div>
          </div>
        </div>
      ))}
      {recentFights.length === 0 && <div className={styles.cmpRfMeta}>No recent fights</div>}
    </div>
  );
};

export default RecentFightsColumn;
