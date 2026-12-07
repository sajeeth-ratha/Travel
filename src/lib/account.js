// Demo accounts and the signed-in user are saved in this browser.
// This is for the class project; it is not real account security.

const USERS_KEY = 'wanderlust_users'
const SESSION_KEY = 'wanderlust_signed_in_user'

const DEMO_ADMIN = {
  id: 'demo-admin',
  name: 'Wanderlust Admin',
  email: 'admin@wanderlust.com',
  password: 'Admin123!',
  phone: '',
  role: 'admin'
}

const DEMO_TRAVELER = {
  id: 'demo-traveler',
  name: 'Alex Morgan',
  email: 'alex@example.com',
  password: 'travel123',
  phone: '+1 555-0144',
  role: 'traveler'
}

function readStoredJson(key, fallback) {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) : fallback
  } catch (error) {
    console.warn(`Could not read ${key} from local storage. Using demo data instead.`, error)
    if (key === SESSION_KEY) localStorage.removeItem(key)
    return fallback
  }
}

export function getUsers() {
  const storedUsers = readStoredJson(USERS_KEY, [])
  const users = Array.isArray(storedUsers) ? storedUsers : []
  let changed = false

  for (const demoAccount of [DEMO_ADMIN, DEMO_TRAVELER]) {
    const savedUser = users.find(user => user.email === demoAccount.email)
    if (!savedUser) {
      users.push(demoAccount)
      changed = true
    } else if (savedUser.id === demoAccount.id && (savedUser.role !== demoAccount.role || savedUser.password !== demoAccount.password)) {
      // Restore the intended role for built-in demo accounts without replacing profile edits.
      savedUser.role = demoAccount.role
      savedUser.password = demoAccount.password
      changed = true
    }
  }

  if (changed || !Array.isArray(storedUsers)) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users))
  }
  return users
}

export function getSignedInUser() {
  const session = readStoredJson(SESSION_KEY, null)
  if (!session || typeof session !== 'object' || !session.id) {
    if (session !== null) localStorage.removeItem(SESSION_KEY)
    return null
  }

  // Use the saved account as the source of truth for role and current profile details.
  const savedUser = getUsers().find(user => user.id === session.id)
  if (!savedUser) {
    localStorage.removeItem(SESSION_KEY)
    return null
  }
  return {
    ...session,
    name: savedUser.name,
    email: savedUser.email,
    phone: savedUser.phone || '',
    avatarUrl: savedUser.avatarUrl || '',
    role: savedUser.role === 'admin' && savedUser.id === DEMO_ADMIN.id && savedUser.email === DEMO_ADMIN.email ? 'admin' : 'traveler'
  }
}

/*
 * This project uses localStorage to simulate accounts for coursework.
 * It is not secure authentication; use only the demo passwords shown on the login page.
 */
export function createAccount(name, email, password, phone = '') {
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
  if (cleanEmail === DEMO_ADMIN.email) {
    throw new Error('That email address is reserved for the demonstration administrator.')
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
    createdAt: new Date().toISOString(),
    role: 'traveler'
  }
  users.push(user)
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
  signIn(cleanEmail, password)
  return user
}

export function signIn(email, password) {
  const cleanEmail = (email || '').trim().toLowerCase()
  const user = getUsers().find(item => item.email === cleanEmail && item.password === password)
  if (!user) throw new Error('Email or password is not correct.')

  const safeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    avatarUrl: user.avatarUrl || '',
    role: user.role === 'admin' && user.id === DEMO_ADMIN.id && user.email === DEMO_ADMIN.email ? 'admin' : 'traveler'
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
    role: user.role === 'admin' && user.id === DEMO_ADMIN.id && user.email === DEMO_ADMIN.email ? 'admin' : 'traveler'
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  return session
}

export function signOut() {
  localStorage.removeItem(SESSION_KEY)
}

export function getDemoAccounts() {
  return [DEMO_ADMIN, DEMO_TRAVELER]
}

// Small page guards shared by the login and dashboard entry points.
export function getAdminPageRedirect(user) {
  if (!user) return 'login.html?next=admin.html'
  return user.role === 'admin' ? '' : 'panel.html'
}

export function getLoginDestination(user, nextPage = '') {
  if (user?.role === 'admin') return 'admin.html'
  const memberPage = nextPage && /^(package\.html\?|room\.html\?|bookings\.html$)/.test(nextPage)
  return memberPage ? nextPage : 'panel.html'
}
