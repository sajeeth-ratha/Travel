import test from 'node:test'
import assert from 'node:assert/strict'
import {
  bookingDateLabel, bookingTitle, formatDate, getDiscountAmount, getLoyaltyPoints,
  getUpcomingDepartureDates, localDate, money
} from '../src/lib/ui.js'

test('display and booking helpers format values consistently', () => {
  assert.equal(money(1200), '$1,200')
  assert.equal(money(12.5), '$12.50')
  assert.equal(formatDate('2027-01-02'), '2 Jan 2027')
  assert.equal(bookingTitle({ packageTitle: 'A trip' }), 'A trip')
  assert.equal(bookingTitle({ roomName: 'A room' }), 'A room')
  assert.equal(bookingDateLabel({ travelDate: '2027-01-02' }), '2 Jan 2027')
  assert.equal(bookingDateLabel({ bookingType: 'room', travelDate: '2027-01-02', checkOutDate: '2027-01-04', nights: 2 }), '2 Jan 2027 – 4 Jan 2027 · 2 nights')
})

test('discounts, rewards, and upcoming trip dates calculate correctly', () => {
  assert.equal(getDiscountAmount({ type: 'percent', value: 10 }, 100), 10)
  assert.equal(getDiscountAmount({ type: 'fixed', value: 150 }, 100), 100)
  assert.equal(getLoyaltyPoints([{ totalPrice: 100, pointsEarned: 10 }, { totalPrice: 50, status: 'Cancelled' }]), 10)

  const today = new Date(2027, 0, 1)
  assert.equal(localDate(today), '2027-01-01')
  assert.deepEqual(getUpcomingDepartureDates({ departureDates: ['2027-01-10'] }, today), ['2027-01-10'])
  assert.equal(getUpcomingDepartureDates({ departureDates: ['2026-01-10'] }, today).length, 4)
})
