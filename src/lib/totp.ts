import { createHmac } from 'crypto'

/**
 * Generate a TOTP code from a secret key.
 * Uses 30-second time step and SHA-1 HMAC (standard TOTP).
 */
export function generateTOTP(secret: string): string {
  const timeStep = Math.floor(Date.now() / 30000)
  const hmac = createHmac('sha1', secret)
  hmac.update(Buffer.from(timeStep.toString()))
  const digest = hmac.digest()
  const offset = digest[digest.length - 1] & 0x0f
  const code =
    ((digest[offset] & 0x7f) << 24) |
    ((digest[offset + 1] & 0xff) << 16) |
    ((digest[offset + 2] & 0xff) << 8) |
    (digest[offset + 3] & 0xff)
  return (code % 1000000).toString().padStart(6, '0')
}
