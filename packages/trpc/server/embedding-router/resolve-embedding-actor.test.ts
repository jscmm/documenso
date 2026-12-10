import { describe, expect, it, vi } from 'vitest';

const { getTeamByIdMock } = vi.hoisted(() => ({
  getTeamByIdMock: vi.fn(),
}));

vi.mock('@documenso/lib/server-only/team/get-team', () => ({
  getTeamById: getTeamByIdMock,
}));

import { resolveEmbeddingActorUserId } from './resolve-embedding-actor';

describe('resolveEmbeddingActorUserId', () => {
  it('returns apiTokenUserId without querying when owner matches token user', async () => {
    getTeamByIdMock.mockReset();

    const actor = await resolveEmbeddingActorUserId({
      ownerUserId: 10,
      apiTokenUserId: 10,
      teamId: 4,
    });

    expect(actor).toBe(10);
    expect(getTeamByIdMock).not.toHaveBeenCalled();
  });

  it('returns the delegated owner userId when the owner belongs to the team', async () => {
    getTeamByIdMock.mockReset().mockResolvedValueOnce({ id: 4 });

    const actor = await resolveEmbeddingActorUserId({
      ownerUserId: 42,
      apiTokenUserId: 10,
      teamId: 4,
    });

    expect(actor).toBe(42);
    expect(getTeamByIdMock).toHaveBeenCalledWith({ teamId: 4, userId: 42 });
  });

  it('falls back to apiTokenUserId when the owner is no longer in the team', async () => {
    getTeamByIdMock.mockReset().mockRejectedValueOnce(new Error('Team not found'));

    const actor = await resolveEmbeddingActorUserId({
      ownerUserId: 42,
      apiTokenUserId: 10,
      teamId: 4,
    });

    expect(actor).toBe(10);
  });
});
