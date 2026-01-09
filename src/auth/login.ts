import crypto from 'crypto';

interface User {
  id: string;
  username: string;
  passwordHash: string;
  salt: string;
}

interface LoginResult {
  success: boolean;
  userId?: string;
  error?: string;
}

// Mock user database
const users: Map<string, User> = new Map();

export function registerUser(username: string, password: string): void {
  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = hashPassword(password, salt);

  const user: User = {
    id: crypto.randomUUID(),
    username,
    passwordHash,
    salt,
  };

  users.set(username, user);
}

function hashPassword(password: string, salt: string): string {
  return crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
}

// FIXED: Use constant-time comparison to prevent timing attacks
export async function login(username: string, password: string): Promise<LoginResult> {
  const user = users.get(username);

  // Always perform hashing even if user doesn't exist to prevent timing attacks
  // Use a dummy salt if user not found to maintain constant time
  const salt = user?.salt ?? crypto.randomBytes(16).toString('hex');
  const passwordHash = hashPassword(password, salt);

  // Use constant-time comparison to prevent timing attacks
  const userPasswordHash = user?.passwordHash ?? crypto.randomBytes(64).toString('hex');

  const passwordMatches = timingSafeEqual(
    Buffer.from(passwordHash, 'hex'),
    Buffer.from(userPasswordHash, 'hex')
  );

  if (!user || !passwordMatches) {
    return { success: false, error: 'Invalid credentials' };
  }

  return { success: true, userId: user.id };
}

// Constant-time comparison helper
function timingSafeEqual(a: Buffer, b: Buffer): boolean {
  try {
    return crypto.timingSafeEqual(a, b);
  } catch {
    // Buffers have different lengths, return false
    return false;
  }
}

// Helper function for testing
export function clearUsers(): void {
  users.clear();
}
