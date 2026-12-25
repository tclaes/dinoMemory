import {APIRequestContext, expect, test} from '@playwright/test';

const AUTH_EMULATOR = 'http://127.0.0.1:9099';
const DOCUMENTS = 'http://127.0.0.1:8080/v1/projects/dinomemory-10d97/databases/(default)/documents';

// A deck of its own, so these scores never show up in the scoreboard tests.
const validScore = {
  user: { stringValue: 'Player' },
  deck: { stringValue: 'rules-test' },
  clicks: { integerValue: '8' },
  durationMs: { integerValue: '65300' },
};

const signUp = async (request: APIRequestContext) => {
  const response = await request.post(
    `${AUTH_EMULATOR}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake-key`,
    { data: { email: `player-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`, password: 'secret123' } },
  );
  expect(response.ok()).toBe(true);
  return { Authorization: `Bearer ${(await response.json()).idToken}` };
};

test.describe('Firestore rules', () => {
  test('let nobody in without signing in', async ({ request }) => {
    expect((await request.get(`${DOCUMENTS}/scores`)).status()).toBe(403);
    expect((await request.post(`${DOCUMENTS}/scores`, { data: { fields: validScore } })).status()).toBe(403);
  });

  test('let a signed-in player read scores and add one, but not change or delete it', async ({ request }) => {
    const headers = await signUp(request);

    const created = await request.post(`${DOCUMENTS}/scores`, { headers, data: { fields: validScore } });
    expect(created.status()).toBe(200);
    expect((await request.get(`${DOCUMENTS}/scores`, { headers })).status()).toBe(200);

    const score = `${DOCUMENTS}/scores/${(await created.json()).name.split('/').pop()}`;
    expect((await request.patch(score, { headers, data: { fields: { ...validScore, clicks: { integerValue: '1' } } } })).status()).toBe(403);
    expect((await request.delete(score, { headers })).status()).toBe(403);
  });

  test('accept a score of a player without a display name', async ({ request }) => {
    const headers = await signUp(request);
    const fields = { ...validScore, user: { nullValue: null } };

    expect((await request.post(`${DOCUMENTS}/scores`, { headers, data: { fields } })).status()).toBe(200);
  });

  test('reject invalid scores and other collections', async ({ request }) => {
    const headers = await signUp(request);
    const withoutDuration = { user: validScore.user, deck: validScore.deck, clicks: validScore.clicks };
    const invalid = [
      { ...validScore, clicks: { integerValue: '0' } },
      { ...validScore, clicks: { stringValue: '8' } },
      { ...validScore, durationMs: { integerValue: '-1' } },
      { ...validScore, user: { stringValue: 'x'.repeat(101) } },
      { ...validScore, extra: { stringValue: 'x' } },
      withoutDuration,
    ];

    for (const fields of invalid) {
      expect((await request.post(`${DOCUMENTS}/scores`, { headers, data: { fields } })).status()).toBe(403);
    }
    expect((await request.get(`${DOCUMENTS}/other`, { headers })).status()).toBe(403);
    expect((await request.post(`${DOCUMENTS}/other`, { headers, data: { fields: validScore } })).status()).toBe(403);
  });
});
