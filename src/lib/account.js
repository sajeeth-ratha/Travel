// Demo accounts and the signed-in user are saved in this browser.
// This is for the class project; it is not real account security.

const USERS_KEY = 'wanderlust_users'
const SESSION_KEY = 'wanderlust_signed_in_user'

const DEMO_TRAVELER = {
  id: 'demo-traveler',
  name: 'Alex Morgan',
  email: 'alex@example.com',
  password: 'travel123',
  phone: '+1 555-0144',
  role: 'traveler'
}

export function getUsers() {
  // Keep the class demo focused on the traveller account.
  const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]')
  let changed = false
  const adminIndex = users.findIndex(user => user.id === 'demo-admin' || user.email === 'admin@wanderlust.com')
  if (adminIndex !== -1) {
    users.splice(adminIndex, 1)
    changed = true
  }
  if (!users.some(user => user.email === DEMO_TRAVELER.email)) {
    users.push(DEMO_TRAVELER)
    changed = true
  }
  if (changed) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users))
  }
  return users
}

export function getSignedInUser() {
  // Read the latest profile details so edits show on every page.
  const session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null')
  if (!session) return null
  if (session.id === 'demo-admin' || session.email === 'admin@wanderlust.com') {
    localStorage.removeItem(SESSION_KEY)
    return null
  }
  const savedUser = getUsers().find(user => user.id === session.id)
  return {
    ...session,
    phone: savedUser?.phone || session.phone || '',
    avatarUrl: savedUser?.avatarUrl || session.avatarUrl || '',
    role: 'traveler'
  }
}

export function createAccount(name, email, password, phone = '') {
  // Check the form before storing the new traveler.
  const users = getUsers()
  const cleanEmail = (email || '').trim().toLowerCase()
  const cleanName = (name || '').trim()
  const cleanPhone = (phone || '').trim()

  if (!cleanName) {
    throw new Error('Please enter your full name.')
  }
  if (!cleanEmail || !cleanEmail.includes('@')) {
    throw new Error('Please enter a valid email address.')
  }
  if (users.some(user => user.email === cleanEmail)) {
    throw new Error('There is already an account with that email.')
  }
  if (!password || password.length < 6) {
    throw new Error('Please use a password with at least 6 characters.')
  }

  const user = {
    id: 'user-' + Date.now(),
    name: cleanName,
    email: cleanEmail,
    password,
    phone: cleanPhone,
    avatarUrl: '',
    role: 'traveler'
  }
  users.push(user)
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
  signIn(cleanEmail, password)
  return user
}

export function signIn(email, password) {
  // Keep only public profile details in the signed-in session.
  const cleanEmail = (email || '').trim().toLowerCase()
  const user = getUsers().find(item => item.email === cleanEmail && item.password === password)
  if (!user) throw new Error('Email or password is not correct.')

  const safeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    avatarUrl: user.avatarUrl || '',
    role: user.role || 'traveler'
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser))
  return safeUser
}

// Save profile edits and refresh the browser session.
export function updateAccountProfile(userId, profileDetails) {
  const users = getUsers()
  const user = users.find(item => item.id === userId)
  if (!user) throw new Error('Your account could not be found. Please log in again.')

  const cleanName = (profileDetails.name || '').trim()
  const cleanEmail = (profileDetails.email || '').trim().toLowerCase()
  let cleanPhone = user.phone || ''
  let avatarUrl = user.avatarUrl || ''
  if (profileDetails.phone !== undefined) cleanPhone = (profileDetails.phone || '').trim()
  if (profileDetails.avatarUrl !== undefined) avatarUrl = profileDetails.avatarUrl || ''
  const newPassword = profileDetails.password || ''

  if (!cleanName || !cleanEmail) throw new Error('Enter your name and email address.')
  if (users.some(item => item.id !== userId && item.email === cleanEmail)) {
    throw new Error('That email address is already used by another account.')
  }
  if (newPassword) {
    if (newPassword.length < 6) throw new Error('New password must be at least 6 characters.')
    user.password = newPassword
  }

  user.name = cleanName
  user.email = cleanEmail
  user.phone = cleanPhone
  user.avatarUrl = avatarUrl
  localStorage.setItem(USERS_KEY, JSON.stringify(users))

  const session = {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    avatarUrl: user.avatarUrl,
    role: user.role || 'traveler'
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  return session
}

export function signOut() {
  localStorage.removeItem(SESSION_KEY)
}

export function getDemoAccounts() {
  return [DEMO_TRAVELER]
}
