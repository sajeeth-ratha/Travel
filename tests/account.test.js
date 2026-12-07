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
const account = await import('../src/lib/account.js')

test('account creation, sign-in, profile updates, and sign-out work', () => {
  localStorage.clear()
  const user = account.createAccount('Taylor Reed', 'TAYLOR@example.com', 'secret123', '555-0100')

  assert.equal(user.email, 'taylor@example.com')
  assert.equal(account.getSignedInUser().id, user.id)
  assert.throws(() => account.createAccount('Taylor Reed', 'taylor@example.com', 'secret123'), /already an account/)
  assert.throws(() => account.signIn('taylor@example.com', 'wrong'), /not correct/)

  account.updateAccountProfile(user.id, {
    name: 'Taylor R.',
    email: 'taylor@example.com',
    phone: '555-0101',
    avatarUrl: 'data:image/jpeg;base64,photo',
    password: 'newpass123'
  })
  assert.equal(account.getSignedInUser().name, 'Taylor R.')
  assert.equal(account.getSignedInUser().avatarUrl, 'data:image/jpeg;base64,photo')
  account.signOut()
  assert.equal(account.getSignedInUser(), null)
  const signedInUser = account.signIn('taylor@example.com', 'newpass123')
  assert.equal(signedInUser.phone, '555-0101')
  assert.equal(signedInUser.avatarUrl, 'data:image/jpeg;base64,photo')
  assert.equal(account.getUsers().length >= 3, true)
  assert.equal(account.getDemoAccounts().length, 2)
})

test('administrator and traveller demo roles stay separate', () => {
  localStorage.clear()
  const admin = account.signIn('admin@wanderlust.com', 'Admin123!')
  assert.equal(admin.role, 'admin')
  assert.equal(account.getSignedInUser().role, 'admin')
  assert.throws(() => account.createAccount('Fake Admin', 'admin@wanderlust.com', 'secret123'), /already an account|reserved/)

  account.signOut()
  const traveler = account.signIn('alex@example.com', 'travel123')
  assert.equal(traveler.role, 'traveler')
  assert.equal(account.getSignedInUser().role, 'traveler')

  account.signOut()
  const newTraveler = account.createAccount('Jamie Lee', 'jamie@example.com', 'secret123')
  assert.equal(newTraveler.role, 'traveler')
  assert.equal(account.getSignedInUser().role, 'traveler')
})

test('login destinations and admin page guard follow account role', () => {
  assert.equal(account.getLoginDestination({ role: 'admin' }), 'admin.html')
  assert.equal(account.getLoginDestination({ role: 'traveler' }), 'panel.html')
  assert.equal(account.getLoginDestination({ role: 'traveler' }, 'package.html?id=pkg-1'), 'package.html?id=pkg-1')
  assert.equal(account.getAdminPageRedirect(null), 'login.html?next=admin.html')
  assert.equal(account.getAdminPageRedirect({ role: 'traveler' }), 'panel.html')
  assert.equal(account.getAdminPageRedirect({ role: 'admin' }), '')
})

test('invalid saved account data recovers the demo accounts', () => {
  localStorage.clear()
  localStorage.setItem('wanderlust_users', '{not json')
  localStorage.setItem('wanderlust_signed_in_user', '{not json')
  const originalWarn = console.warn
  console.warn = () => {}
  try {
    assert.equal(account.getUsers().length, 2)
    assert.equal(account.getSignedInUser(), null)
    assert.equal(account.getUsers().length, 2)
  } finally {
    console.warn = originalWarn
  }
})
