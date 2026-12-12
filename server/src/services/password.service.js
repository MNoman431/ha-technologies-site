import bcrypt from 'bcryptjs'

const ROUNDS = 12
export const hashPassword = (plain) => bcrypt.hash(plain, ROUNDS)
export const verifyPassword = (plain, hash) => bcrypt.compare(plain, hash)

// Compared against when the email is unknown, so "no such user" costs the same time as "wrong password".
export const DUMMY_HASH = bcrypt.hashSync('not-a-real-password-0', ROUNDS)
