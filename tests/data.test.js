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

  data.savePackage({ id: 'test-trip', title: 'Test trip', destination: 'Paris', price: 100, duration: 3 })
  assert.equal(data.getPackageById('test-trip').price, 100)
  data.savePackage({ id: 'test-trip', title: 'Updated test trip', price: 125 })
  assert.equal(data.getPackageById('test-trip').price, 125)
  const packageBooking = data.createBooking({ packageId: 'test-trip', travelDate: dateAfter(30), totalPrice: 125, userId: 'test-user' })
  data.toggleWishlist('test-trip')
  data.deletePackage('test-trip')
  assert.equal(data.getPackageById('test-trip'), null)
  assert.equal(data.getBookingById(packageBooking.id).packageId, 'test-trip')
  assert.equal(data.isWishlisted('test-trip'), false)

  data.saveRoom({ name: 'Test room', property: 'Test Hotel', price: 90, country: 'France', guests: 2 })
  const testRoom = data.getRooms().find(room => room.name === 'Test room')
  assert.ok(testRoom)
  data.saveRoom({ ...testRoom, price: 110 })
  assert.equal(data.getRoomById(testRoom.id).price, 110)
  const roomBooking = data.createBooking({ bookingType: 'room', roomId: testRoom.id, travelDate: dateAfter(40), checkOutDate: dateAfter(41), adults: 1, totalPrice: 110, userId: 'test-user' })
  data.deleteRoom(testRoom.id)
  assert.equal(data.getRoomById(testRoom.id), null)
  assert.equal(data.getBookingById(roomBooking.id).roomId, testRoom.id)
  assert.throws(() => data.savePackage({ title: 'No price', destination: 'Paris', price: 0, duration: 3 }), /price greater than zero/)
  assert.throws(() => data.saveRoom({ name: 'No hotel', price: 10, guests: 1 }), /room name and hotel name/)
})

test('booking storage supports dates, updates, and cancellation', () => {
  localStorage.clear()
  data.initStorage()
  const booking = data.createBooking({ packageId: 'pkg-1', travelDate: dateAfter(30), totalPrice: 100, userId: 'test-traveler' })

  assert.equal(data.getBookingById(booking.id).bookingRef.startsWith(`TRV-${new Date().getFullYear()}-`), true)
  assert.equal(data.canCancelBooking(booking), true)
  assert.ok(data.daysUntilTravel(booking.travelDate) >= 29)
  assert.equal(data.updateBooking(booking.id, { totalPrice: 125 }).totalPrice, 125)
  assert.equal(data.cancelBooking(booking.id), false)
  assert.equal(data.cancelBooking(booking.id, 'someone-else'), false)
  assert.ok(data.cancelBooking(booking.id, booking.userId))
  assert.equal(data.getBookingById(booking.id).status, 'Cancelled')
  assert.equal(data.canCancelBooking(data.getBookingById(booking.id)), false)
  assert.equal(data.daysUntilTravel('not-a-date'), null)

  const closeBooking = data.createBooking({ packageId: 'pkg-2', travelDate: dateAfter(2), userId: 'test-traveler' })
  assert.equal(data.canCancelBooking(closeBooking), false)
  assert.equal(data.cancelBooking(closeBooking.id, closeBooking.userId), false)
})

test('new bookings record the selected demo payment status', () => {
  localStorage.clear()
  data.initStorage()

  const paidBooking = data.createBooking({
    packageId: 'pkg-1', travelDate: dateAfter(30), totalPrice: 100,
    paymentMethod: 'Demo card'
  })
  const pendingBooking = data.createBooking({
    packageId: 'pkg-2', travelDate: dateAfter(35), totalPrice: 100,
    paymentMethod: 'Pay at agency'
  })

  assert.equal(paidBooking.paymentStatus, 'Demo payment approved')
  assert.equal(pendingBooking.paymentStatus, 'Payment pending')
  assert.throws(() => data.createBooking({
    packageId: 'pkg-3', travelDate: dateAfter(40), paymentMethod: 'Bank transfer'
  }), /supported payment option/)
})

test('package bookings use available places and return them when a booking is cancelled', () => {
  localStorage.clear()
  data.initStorage()

  const trip = data.getPackageById('pkg-3')
  data.savePackage({ ...trip, maxGuests: 8, groupSize: '8 Travelers Max', availablePlaces: 2 })
  const booking = data.createBooking({
    packageId: trip.id,
    travelDate: dateAfter(30),
    adults: 2,
    totalPrice: 100,
    userId: 'capacity-test-traveler'
  })

  assert.equal(data.getPackageById(trip.id).availablePlaces, 0)
  assert.throws(() => data.createBooking({
    packageId: trip.id, travelDate: dateAfter(35), adults: 1, totalPrice: 100
  }), /fully booked/)

  assert.ok(data.cancelBooking(booking.id, booking.userId))
  assert.equal(data.getPackageById(trip.id).availablePlaces, 2)

  const secondBooking = data.createBooking({
    packageId: trip.id, travelDate: dateAfter(40), adults: 2, totalPrice: 100
  })
  data.updateBooking(secondBooking.id, { adults: 1, totalPrice: 100 })
  assert.equal(data.getPackageById(trip.id).availablePlaces, 1)
  data.updateBooking(secondBooking.id, { status: 'Cancelled' })
  assert.equal(data.getPackageById(trip.id).availablePlaces, 2)
  data.updateBooking(secondBooking.id, { status: 'Confirmed' })
  assert.equal(data.getPackageById(trip.id).availablePlaces, 1)
})

test('room bookings reject overlapping dates but allow check-out day turnover', () => {
  localStorage.clear()
  data.initStorage()
  const first = data.createBooking({
    bookingType: 'room', roomId: 'room-1', travelDate: dateAfter(20), checkOutDate: dateAfter(23),
    adults: 2, totalPrice: 855, userId: 'test-traveler'
  })

  assert.throws(() => data.createBooking({
    bookingType: 'room', roomId: 'room-1', travelDate: dateAfter(22), checkOutDate: dateAfter(25),
    adults: 2, totalPrice: 855
  }), /already booked/)
  assert.doesNotThrow(() => data.createBooking({
    bookingType: 'room', roomId: 'room-1', travelDate: dateAfter(23), checkOutDate: dateAfter(25),
    adults: 2, totalPrice: 570
  }))

  assert.equal(data.cancelBooking(first.id, 'someone-else'), false)
  assert.ok(data.cancelBooking(first.id, first.userId))
})

test('room availability dates mean the last permitted check-in date', () => {
  localStorage.clear()
  data.initStorage()
  const room = data.getRoomById('room-1')
  data.saveRoom({ ...room, availableFrom: dateAfter(3), availableTo: dateAfter(5) })

  assert.equal(data.getRoomBookingError({ roomId: 'room-1', checkIn: dateAfter(5), checkOut: dateAfter(8), guests: 2 }), '')
  assert.match(data.getRoomBookingError({ roomId: 'room-1', checkIn: dateAfter(6), checkOut: dateAfter(8), guests: 2 }), /not available/)
  assert.doesNotThrow(() => data.createBooking({ bookingType: 'room', roomId: 'room-1', travelDate: dateAfter(5), checkOutDate: dateAfter(8), adults: 2, totalPrice: 855 }))
})

test('booking storage validates the item, dates, guests and total price', () => {
  localStorage.clear()
  data.initStorage()
  assert.throws(() => data.createBooking({ packageId: 'missing', travelDate: dateAfter(30) }), /no longer available/)
  assert.throws(() => data.createBooking({ packageId: 'pkg-1', travelDate: '2027-02-30' }), /valid travel date/)
  assert.throws(() => data.createBooking({ packageId: 'pkg-1', travelDate: dateAfter(30), adults: 13 }), /allows up to/)
  assert.throws(() => data.createBooking({ packageId: 'pkg-1', travelDate: dateAfter(30), totalPrice: 999999 }), /total is not valid/)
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
  assert.ok(JSON.parse(backup).rooms.length >= 8)
  localStorage.setItem('wanderlust_rooms', '[]')
  assert.equal(data.importDataJSON(backup), true)
  assert.ok(data.getRooms().length >= 8)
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
