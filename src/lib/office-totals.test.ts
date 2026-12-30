import { SignJWT, createLocalJWKSet, exportJWK, generateKeyPair } from 'jose';
import { describe, expect, it } from 'vitest';
import { isOffice } from '@/lib/office-totals';

const OFFICE = 'owner:chaceclaborns-projects:project:chaceclaborn-com:environment:production';
const ISSUER = 'https://oidc.vercel.com/chaceclaborns-projects';

async function setup() {
  const { publicKey, privateKey } = await generateKeyPair('RS256');
  const keys = createLocalJWKSet({ keys: [{ ...(await exportJWK(publicKey)), alg: 'RS256' }] });
  const ask = async (claims: { sub?: string; iss?: string; aud?: string; exp?: string | number; key?: CryptoKey }) => {
    const token = await new SignJWT({})
      .setProtectedHeader({ alg: 'RS256' })
      .setSubject(claims.sub ?? OFFICE)
      .setIssuer(claims.iss ?? ISSUER)
      .setAudience(claims.aud ?? 'office-totals')
      .setExpirationTime(claims.exp ?? '5m')
      .sign(claims.key ?? privateKey);
    return isOffice(new Request('https://x.test/api/totals', { headers: { authorization: `Bearer ${token}` } }), keys);
  };
  return { ask, keys };
}

describe('isOffice', () => {
  it('lets in the live Office website', async () => {
    const { ask } = await setup();
    expect(await ask({})).toBe(true);
  });

  it('turns everyone else away', async () => {
    const { ask, keys } = await setup();
    const stranger = await generateKeyPair('RS256');
    expect(await isOffice(new Request('https://x.test/api/totals'), keys)).toBe(false);
    expect(await ask({ key: stranger.privateKey })).toBe(false);
    expect(await ask({ sub: OFFICE.replace('production', 'preview') })).toBe(false);
    expect(await ask({ sub: OFFICE.replace('chaceclaborn-com', 'another-app') })).toBe(false);
    expect(await ask({ iss: 'https://oidc.vercel.com/another-team' })).toBe(false);
    expect(await ask({ aud: 'https://vercel.com/chaceclaborns-projects' })).toBe(false);
    expect(await ask({ exp: Math.floor(Date.now() / 1000) - 60 })).toBe(false);
  });
});
