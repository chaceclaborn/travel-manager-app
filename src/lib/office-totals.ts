import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from 'jose';

/**
 * Totals for the owner's private Office page: numbers only, never a name, an
 * account or an entry.
 *
 * Vercel signs a short-lived token for the Office website, and only that token,
 * from its live deployment, opens /api/totals. There is no shared key to keep.
 */
export interface Total {
  label: string;
  value: number;
}

const ISSUER = 'https://oidc.vercel.com/chaceclaborns-projects';
const officeKeys = createRemoteJWKSet(new URL(`${ISSUER}/.well-known/jwks`));

export async function isOffice(request: Request, keys: JWTVerifyGetKey = officeKeys): Promise<boolean> {
  const token = request.headers.get('authorization')?.match(/^Bearer (\S+)$/)?.[1];
  if (!token) return false;
  try {
    await jwtVerify(token, keys, {
      issuer: ISSUER,
      audience: 'office-totals',
      subject: 'owner:chaceclaborns-projects:project:chaceclaborn-com:environment:production',
      algorithms: ['RS256'],
    });
    return true;
  } catch {
    return false;
  }
}

export const DAY_MS = 24 * 60 * 60 * 1000;
