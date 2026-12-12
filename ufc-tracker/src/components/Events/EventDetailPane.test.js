import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import EventDetailPane from './EventDetailPane';

jest.mock('./FightComparisonCard', () => () => <div>comparison</div>);
jest.mock('./FightBreakdownPanel', () => () => <div>breakdown</div>);

const eventData = {
  info: { name: 'UFC 1', date: '2030-01-01', time: '22:00', location: 'Here' },
  fights: [{ id: 'a', fighter1: 'Ann Alpha', fighter2: 'Bea Beta', card_section: 'Main Card' }],
};

test('clicking an open fight again collapses it', () => {
  render(<EventDetailPane eventKey="e" eventData={eventData} />);
  const row = screen.getByRole('button', { name: /Ann Alpha/ });

  fireEvent.click(row);
  expect(screen.getByText('comparison')).toBeTruthy();
  expect(row.getAttribute('aria-expanded')).toBe('true');

  fireEvent.click(row);
  expect(screen.queryByText('comparison')).toBeNull();
  expect(row.getAttribute('aria-expanded')).toBe('false');
});

test('list row shows both records and the division', () => {
  const data = {
    info: eventData.info,
    fights: [{
      id: 'a', fighter1: 'Ann Alpha', fighter2: 'Bea Beta', card_section: 'Main Card', weight_class: '155',
      fighter1_data: { name: 'Ann Alpha', wins_total: 10, losses_total: 2 },
      fighter2_data: { name: 'Bea Beta', wins_total: 7, losses_total: 1 },
    }],
  };
  render(<EventDetailPane eventKey="e" eventData={data} />);
  const row = screen.getByRole('button', { name: /Ann Alpha/ });

  expect(row.textContent).toContain('10-2');
  expect(row.textContent).toContain('7-1');
  expect(row.textContent).toContain('Lightweight');
});

