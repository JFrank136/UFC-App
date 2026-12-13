import React from 'react';
import styles from '../styles/Favorites.module.css';

/**
 * Loading skeleton card component
 */
export const SkeletonCard = () => (
  <div className={styles.skeletonCard}>
    <div className={styles.skeletonTitle}></div>
    <div className={styles.skeletonButtons}>                
      <div className={styles.skeletonButton}></div>
      <div className={styles.skeletonButton}></div>
    </div>
  </div>
);

/**
 * Empty state component when no fighters are found
 */
export const EmptyState = () => (
  <div className={styles.emptyState}>
    <div className={styles.emptyIcon}>🥊</div>
    <h3>No Fighters in Your Corner</h3>
    <p>Start building your fighter collection by exploring and saving your favorites!</p>
  </div>
);

/**
 * Confirmation modal for removing fighters
 */
export const ConfirmModal = ({ fighterToRemove, onCancel, onConfirm }) => (
  <div className={styles.modalOverlay} onClick={onCancel}>
    <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
      <h3>Remove Fighter</h3>
      <p>Are you sure you want to remove <strong>{fighterToRemove?.fighter}</strong> from your list?</p>
      <div className={styles.modalButtons}>
        <button className={styles.btnCancel} onClick={onCancel}>
          Cancel
        </button>
        <button className={styles.btnConfirm} onClick={onConfirm}>
          Remove
        </button>
      </div>
    </div>
  </div>
);