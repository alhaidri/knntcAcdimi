import { createHash, createHmac, timingSafeEqual } from 'node:crypto'

// Use globalThis to ensure single instance of token stores across all API routes in Next.js Turbopack
const globalForAuth = globalThis as unknown as {
  _validTokens?: Map<string, AuthData>
  _tempTokens?: Map<string, string>
  _revokedTokens?: Set<string>
}

function getAuthSecret(): string {
  const raw = process.env.AUTH_SECRET || process.env.DATABASE_URL || 'kunntc-dev-secret-change-in-production'
  return createHash('sha256').update(raw).digest('hex')
}

function signPayload(payload: object): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
  const sig = createHmac('sha256', getAuthSecret()).update(encoded).digest('base64url')
  return `${encoded}.${sig}`
}

function verifySignedPayload<T>(token: string): T | null {
  const parts = token.split('.')
  if (parts.length !== 2) return null
  const [encoded, sig] = parts
  const expected = createHmac('sha256', getAuthSecret()).update(encoded).digest('base64url')
  const sigBuf = Buffer.from(sig)
  const expectedBuf = Buffer.from(expected)
  if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) {
    return null
  }
  try {
    return JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as T
  } catch {
    return null
  }
}

// Token expiration: 24 hours in milliseconds
const TOKEN_EXPIRY_MS = 24 * 60 * 60 * 1000

// Temp token expiration: 5 minutes
const TEMP_TOKEN_EXPIRY_MS = 5 * 60 * 1000

export type SubAdminRole = 'course_editor' | 'content_editor'

export interface AuthData {
  timestamp: number
  isAdmin: boolean
  subAdminId?: string
  role?: SubAdminRole
  courseId?: string | null
  permissions?: string[]  // Granular permissions
}

// Permission action categories (used in API routes for coarse checks)
export type PermissionAction =
  | 'stats'
  | 'courses:read'
  | 'courses:write'
  | 'modules:write'
  | 'lessons:write'
  | 'content:read'
  | 'content:write'
  | 'structure'
  | 'import_lessons'
  | 'writeups:read'
  | 'writeups:write'
  | 'certifications:read'
  | 'certifications:write'
  | 'projects:read'
  | 'projects:write'
  | 'sub_admins'
  | 'team'
  | 'password'
  | '2fa'
  | 'settings'
  | 'visibility'

// Granular permissions for fine-grained control
export type GranularPermission =
  // Courses
  | 'courses:create'
  | 'courses:edit'
  | 'courses:delete'
  | 'courses:publish'
  // Modules
  | 'modules:create'
  | 'modules:edit'
  | 'modules:delete'
  // Lessons
  | 'lessons:create'
  | 'lessons:edit'
  | 'lessons:delete'
  // Content
  | 'content:view'
  | 'content:edit'
  // Structure & Import
  | 'structure:manage'
  | 'lessons:import'

// Role presets: default granular permissions for each role
export const ROLE_PRESETS: Record<SubAdminRole, GranularPermission[]> = {
  course_editor: [
    'courses:create', 'courses:edit', 'courses:delete', 'courses:publish',
    'modules:create', 'modules:edit', 'modules:delete',
    'lessons:create', 'lessons:edit', 'lessons:delete',
    'content:view', 'content:edit',
    'structure:manage', 'lessons:import',
  ],
  content_editor: [
    'content:view', 'content:edit',
  ],
}

// All available granular permissions grouped by category for UI
export const PERMISSION_GROUPS = [
  {
    label: 'Courses',
    permissions: [
      { key: 'courses:create' as GranularPermission, label: 'Create courses' },
      { key: 'courses:edit' as GranularPermission, label: 'Edit courses' },
      { key: 'courses:delete' as GranularPermission, label: 'Delete courses' },
      { key: 'courses:publish' as GranularPermission, label: 'Publish/Unpublish courses' },
    ],
  },
  {
    label: 'Modules',
    permissions: [
      { key: 'modules:create' as GranularPermission, label: 'Create modules' },
      { key: 'modules:edit' as GranularPermission, label: 'Edit modules' },
      { key: 'modules:delete' as GranularPermission, label: 'Delete modules' },
    ],
  },
  {
    label: 'Lessons',
    permissions: [
      { key: 'lessons:create' as GranularPermission, label: 'Create lessons' },
      { key: 'lessons:edit' as GranularPermission, label: 'Edit lessons' },
      { key: 'lessons:delete' as GranularPermission, label: 'Delete lessons' },
    ],
  },
  {
    label: 'Content',
    permissions: [
      { key: 'content:view' as GranularPermission, label: 'View content' },
      { key: 'content:edit' as GranularPermission, label: 'Edit content' },
    ],
  },
  {
    label: 'Advanced',
    permissions: [
      { key: 'structure:manage' as GranularPermission, label: 'Manage structure' },
      { key: 'lessons:import' as GranularPermission, label: 'Import lessons' },
    ],
  },
]

// In-memory token store for sessions (token -> AuthData)
if (!globalForAuth._validTokens) {
  globalForAuth._validTokens = new Map<string, AuthData>()
}
export const validTokens = globalForAuth._validTokens

// Temporary tokens for 2FA pending login (token -> adminId)
if (!globalForAuth._tempTokens) {
  globalForAuth._tempTokens = new Map<string, string>()
}
export const tempTokens = globalForAuth._tempTokens

/**
 * Check if an auth session has a specific granular permission.
 * Admins always have all permissions.
 * Sub-admins check their permissions array, falling back to role defaults.
 */
export function hasGranularPermission(auth: AuthData, permission: string): boolean {
  if (auth.isAdmin) return true

  // If granular permissions are explicitly set, use them
  if (auth.permissions && auth.permissions.length > 0) {
    return auth.permissions.includes(permission)
  }

  // Fall back to role defaults
  const role = auth.role as SubAdminRole | undefined
  if (role && ROLE_PRESETS[role]) {
    return ROLE_PRESETS[role].includes(permission as GranularPermission)
  }

  return false
}

/**
 * Check if an auth session has permission for a given action (coarse-grained).
 * Admins have full access. Sub-admins are restricted by role or granular permissions.
 */
export function hasPermission(auth: AuthData, action: PermissionAction): boolean {
  if (auth.isAdmin) return true

  // If granular permissions are explicitly set, use them for fine-grained checks
  if (auth.permissions && auth.permissions.length > 0) {
    switch (action) {
      // Stats and reading courses always allowed
      case 'stats':
      case 'courses:read':
        return true

      // Course write: need any of create/edit/delete
      case 'courses:write':
        return (
          auth.permissions.includes('courses:create') ||
          auth.permissions.includes('courses:edit') ||
          auth.permissions.includes('courses:delete')
        )

      // Module write: need any of create/edit/delete
      case 'modules:write':
        return (
          auth.permissions.includes('modules:create') ||
          auth.permissions.includes('modules:edit') ||
          auth.permissions.includes('modules:delete')
        )

      // Lesson write: need any of create/edit/delete
      case 'lessons:write':
        return (
          auth.permissions.includes('lessons:create') ||
          auth.permissions.includes('lessons:edit') ||
          auth.permissions.includes('lessons:delete')
        )

      // Content read/write
      case 'content:read':
        return auth.permissions.includes('content:view')
      case 'content:write':
        return auth.permissions.includes('content:edit')

      // Structure & import
      case 'structure':
        return auth.permissions.includes('structure:manage')
      case 'import_lessons':
        return auth.permissions.includes('lessons:import')

      // Visibility (publish/unpublish)
      case 'visibility':
        return auth.permissions.includes('courses:publish')

      // Sub-admins cannot manage these
      case 'writeups:read':
      case 'writeups:write':
      case 'certifications:read':
      case 'certifications:write':
      case 'projects:read':
      case 'projects:write':
      case 'sub_admins':
      case 'team':
      case 'password':
      case '2fa':
      case 'settings':
        return false

      default:
        return false
    }
  }

  // Fall back to role-based defaults (backward compatible)
  switch (action) {
    case 'stats':
    case 'courses:read':
      return true

    case 'courses:write':
    case 'modules:write':
    case 'lessons:write':
    case 'structure':
    case 'import_lessons':
    case 'visibility':
      return auth.role === 'course_editor'

    case 'content:read':
    case 'content:write':
      return auth.role === 'content_editor' || auth.role === 'course_editor'

    case 'writeups:read':
    case 'writeups:write':
    case 'certifications:read':
    case 'certifications:write':
    case 'projects:read':
    case 'projects:write':
    case 'sub_admins':
    case 'team':
    case 'password':
    case '2fa':
    case 'settings':
      return false

    default:
      return false
  }
}

if (!globalForAuth._revokedTokens) {
  globalForAuth._revokedTokens = new Set<string>()
}
const revokedTokens = globalForAuth._revokedTokens

/**
 * Generate a stateless signed token for main admin authentication (works on serverless).
 */
export function generateToken(): string {
  const data: AuthData = { timestamp: Date.now(), isAdmin: true }
  const token = signPayload(data)
  validTokens.set(token, data)
  return token
}

/**
 * Generate a stateless signed token for sub-admin authentication with role and permissions metadata.
 */
export function generateSubAdminToken(
  subAdminId: string,
  role: SubAdminRole,
  courseId: string | null,
  permissions: string[] | null
): string {
  const perms = permissions && permissions.length > 0 ? permissions : undefined
  const data: AuthData = { timestamp: Date.now(), isAdmin: false, subAdminId, role, courseId, permissions: perms }
  const token = signPayload(data)
  validTokens.set(token, data)
  return token
}

/**
 * Generate a signed temporary token for 2FA pending login.
 */
export function generateTempToken(adminId: string): string {
  const token = signPayload({ adminId, timestamp: Date.now(), purpose: '2fa' })
  tempTokens.set(token, adminId)
  setTimeout(() => {
    tempTokens.delete(token)
  }, TEMP_TOKEN_EXPIRY_MS)
  return token
}

/**
 * Verify and consume a temp token, returning the associated adminId.
 */
export function verifyTempToken(token: string | null | undefined): string | null {
  if (!token || revokedTokens.has(token)) return null

  const payload = verifySignedPayload<{ adminId?: string; timestamp?: number; purpose?: string }>(token)
  if (payload && payload.purpose === '2fa' && payload.adminId && payload.timestamp) {
    if (Date.now() - payload.timestamp > TEMP_TOKEN_EXPIRY_MS) return null
    revokedTokens.add(token)
    tempTokens.delete(token)
    return payload.adminId
  }

  const adminId = tempTokens.get(token)
  if (!adminId) return null
  tempTokens.delete(token)
  return adminId
}

/**
 * Verify if a token is valid and not expired.
 */
export function verifyAdmin(token: string | null | undefined): AuthData | null {
  if (!token || revokedTokens.has(token)) return null

  const now = Date.now()

  // Verify stateless signed token first (survives Vercel serverless cold starts)
  const signedData = verifySignedPayload<AuthData>(token)
  if (signedData && typeof signedData.timestamp === 'number' && typeof signedData.isAdmin === 'boolean') {
    if (now - signedData.timestamp > TOKEN_EXPIRY_MS) return null
    return signedData
  }

  for (const [key, data] of validTokens.entries()) {
    if (now - data.timestamp > TOKEN_EXPIRY_MS) {
      validTokens.delete(key)
    }
  }

  const data = validTokens.get(token)
  if (!data) return null
  if (now - data.timestamp > TOKEN_EXPIRY_MS) {
    validTokens.delete(token)
    return null
  }

  return data
}

/**
 * Extract and verify the Bearer token from a request.
 */
export function checkAuth(request: Request): AuthData | null {
  const authHeader = request.headers.get('authorization')
  const token = authHeader?.replace('Bearer ', '')
  return verifyAdmin(token)
}

/**
 * Revoke a token (used for logout).
 */
export function revokeToken(token: string): void {
  revokedTokens.add(token)
  validTokens.delete(token)
}