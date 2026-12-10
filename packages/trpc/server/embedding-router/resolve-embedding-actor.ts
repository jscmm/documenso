import { getTeamById } from '@documenso/lib/server-only/team/get-team';

/**
 * Attribute embedded envelope actions to the envelope's delegated owner when
 * that owner belongs to the team, rather than the team API token's creator.
 */
export const resolveEmbeddingActorUserId = async ({
  ownerUserId,
  apiTokenUserId,
  teamId,
}: {
  ownerUserId: number;
  apiTokenUserId: number;
  teamId: number;
}): Promise<number> => {
  if (ownerUserId === apiTokenUserId) {
    return apiTokenUserId;
  }

  const isOwnerInTeam = await getTeamById({ teamId, userId: ownerUserId })
    .then(() => true)
    .catch(() => false);

  return isOwnerInTeam ? ownerUserId : apiTokenUserId;
};
