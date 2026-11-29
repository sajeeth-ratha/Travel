import test from 'node:test'
import assert from 'node:assert/strict'

class MemoryStorage {
  values = new Map()

  getItem(key) {
    return this.values.has(key) ? this.values.get(key) : null
  }

  setItem(key, value) {
    this.values.set(key, String(value))
  }

  removeItem(key) {
    this.values.delete(key)
  }

  clear() {
    this.values.clear()
  }
}

globalThis.localStorage = new MemoryStorage()
const data = await import('../src/lib/data.js')

function dateAfter(days) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

test('trip and room storage supports listing, saving, editing, and deleting', () => {
  localStorage.clear()
  data.initStorage()

  assert.ok(data.getPackages().length >= 8)
  assert.ok(data.getRooms().length >= 8)
  assert.equal(data.getPackageById('pkg-1').destination, 'Santorini')
  assert.ok(data.getRoomById('room-1'))

  data.savePackage({ id: 'test-trip', title: 'Test trip', price: 100 })
  assert.equal(data.getPackageById('test-trip').price, 100)
  data.savePackage({ id: 'test-trip', title: 'Updated test trip', price: 125 })
  assert.equal(data.getPackageById('test-trip').price, 125)
  data.deletePackage('test-trip')
  assert.equal(data.getPackageById('test-trip'), null)

  data.saveRoom({ name: 'Test room', price: 90, country: 'France', guests: 2 })
  const testRoom = data.getRooms().find(room => room.name === 'Test room')
  assert.ok(testRoom)
  data.saveRoom({ ...testRoom, price: 110 })
  assert.equal(data.getRoomById(testRoom.id).price, 110)
  data.deleteRoom(testRoom.id)
  assert.equal(data.getRoomById(testRoom.id), null)
})

test('booking storage supports dates, updates, and cancellation', () => {
  localStorage.clear()
  data.initStorage()
  const booking = data.createBooking({ packageId: 'pkg-1', travelDate: dateAfter(30), totalPrice: 100 })

  assert.equal(data.getBookingById(booking.id).bookingRef.startsWith(`TRV-${new Date().getFullYear()}-`), true)
  assert.equal(data.canCancelBooking(booking), true)
  assert.ok(data.daysUntilTravel(booking.travelDate) >= 29)
  assert.equal(data.updateBooking(booking.id, { totalPrice: 125 }).totalPrice, 125)
  assert.ok(data.cancelBooking(booking.id))
  assert.equal(data.getBookingById(booking.id).status, 'Cancelled')
  assert.equal(data.canCancelBooking(data.getBookingById(booking.id)), false)
  assert.equal(data.daysUntilTravel('not-a-date'), null)

  const closeBooking = data.createBooking({ packageId: 'pkg-2', travelDate: dateAfter(2) })
  assert.equal(data.canCancelBooking(closeBooking), false)
  assert.equal(data.cancelBooking(closeBooking.id), false)
})

test('wishlist, discounts, reviews, and data import/export work', () => {
  localStorage.clear()
  data.initStorage()

  assert.equal(data.isWishlisted('pkg-1'), true)
  data.toggleWishlist('pkg-1')
  assert.equal(data.isWishlisted('pkg-1'), false)
  data.toggleWishlist('pkg-1')
  assert.equal(data.validatePromoCode(' welcome10 ').value, 10)
  assert.equal(data.validatePromoCode('unknown'), null)

  const before = data.getPackageById('pkg-1').reviewCount
  assert.equal(data.addReview('pkg-1', { rating: 5 }), true)
  assert.equal(data.getPackageById('pkg-1').reviewCount, before + 1)
  assert.equal(data.addReview('missing-trip', { rating: 5 }), false)

  const backup = data.exportDataJSON()
  assert.equal(data.importDataJSON(backup), true)
  const originalError = console.error
  const importErrors = []
  console.error = (...args) => importErrors.push(args)
  try {
    assert.equal(data.importDataJSON('{bad json'), false)
    assert.equal(data.importDataJSON('{"packages":{}}'), false)
  } finally {
    console.error = originalError
  }
  assert.equal(importErrors.length, 1)

  data.resetToDemoData()
  assert.equal(data.getPackageById('pkg-1').destination, 'Santorini')
})
