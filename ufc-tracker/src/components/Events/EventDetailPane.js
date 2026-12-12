import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Users } from 'lucide-react';
import styles from '../../styles/Events.module.css';
import { formatDate, formatTime, groupFightsBySection } from '../../utils/eventHelpers';
import FightList from './FightList';

const SECTION_ORDER = ['Main Card', 'Preliminary Card', 'Early Prelims'];
const SECTION_LABEL = { 'Main Card': 'Main Card', 'Preliminary Card': 'Prelims', 'Early Prelims': 'Early Prelims' };

const EventDetailPane = ({ eventKey, eventData }) => {
  const [activeSection, setActiveSection] = useState('Main Card');

  // Switching events returns to the main card with nothing open
  useEffect(() => {
    setActiveSection('Main Card');
  }, [eventKey]);

  const sectioned = groupFightsBySection(eventData.fights);
  const sectionsPresent = SECTION_ORDER.filter((s) => (sectioned[s] || []).length > 0);
  const activeFights = sectioned[activeSection] || [];

  return (
    <div className={styles.desktopDetail}>
      <div className={styles.desktopEventHeader}>
        <h2>{eventData.info.name}</h2>
        <div className={styles.desktopEventMeta}>
          <span><Calendar size={13} /> {formatDate(eventData.info.date)}</span>
          <span><Calendar size={13} /> {formatTime(eventData.info.time)}</span>
          {eventData.info.location && <span><MapPin size={13} /> {eventData.info.location}</span>}
          <span><Users size={13} /> {eventData.fights.length} fight{eventData.fights.length !== 1 ? 's' : ''}</span>
        </div>
      </div>

      <div className={styles.desktopSegmented}>
        {sectionsPresent.map((section) => (
          <button
            key={section}
            type="button"
            className={`${styles.desktopSegPill} ${activeSection === section ? styles.desktopSegPillActive : ''}`}
            aria-pressed={activeSection === section}
            onClick={() => setActiveSection(section)}
          >
            {SECTION_LABEL[section]}
          </button>
        ))}
      </div>

      <FightList key={`${eventKey}|${activeSection}`} fights={activeFights} allFights={eventData.fights} />
    </div>
  );
};

export default EventDetailPane;
