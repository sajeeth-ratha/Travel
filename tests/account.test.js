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
