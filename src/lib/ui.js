// Format common values once so every page displays them the same way.
export function money(amount) {
  const value = Number(amount || 0)
  const digits = Number.isInteger(value) ? 0 : 2
  return '$' + value.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: 2 })
}

export function formatDate(date) {
  if (!date) return 'Date not selected'
  return new Date(`${date}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function bookingTitle(booking) {
  return booking.packageTitle || booking.roomName || 'Room reservation'
}

export function bookingDateLabel(booking) {
  if (booking.bookingType === 'room' && booking.checkOutDate) {
    return `${formatDate(booking.travelDate)} – ${formatDate(booking.checkOutDate)} · ${booking.nights || 1} ${booking.nights === 1 ? 'night' : 'nights'}`
  }
  return formatDate(booking.travelDate)
}

// Work out how much a promo code saves on a booking.
export function getDiscountAmount(promo, subtotal) {
  if (!promo) return 0
  if (promo.type === 'percent') return Math.round(subtotal * promo.value / 100)
  return Math.min(subtotal, promo.value)
}

// Add points from active bookings and leave out cancelled trips.
export function getLoyaltyPoints(bookings) {
  return bookings.filter(booking => booking.status !== 'Cancelled').reduce((total, booking) => {
    const earned = booking.pointsEarned ?? Math.floor(Number(booking.totalPrice || 0) / 10)
    return total + Number(earned) - Number(booking.pointsUsed || 0)
  }, 0)
}

export function localDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

// Use the trip's listed dates, or offer a few sample dates for the demo.
export function getUpcomingDepartureDates(trip, from = new Date()) {
  const today = localDate(from)
  const listedDates = (trip?.departureDates || []).filter(date => date >= today)
  if (listedDates.length) return listedDates
  return [30, 60, 90, 120].map(days => {
    const date = new Date(from.getFullYear(), from.getMonth(), from.getDate() + days)
    return localDate(date)
  })
}
