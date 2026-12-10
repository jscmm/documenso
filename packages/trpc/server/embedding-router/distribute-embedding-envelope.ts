import { AppError, AppErrorCode } from '@documenso/lib/errors/app-error';
import { sendDocument } from '@documenso/lib/server-only/document/send-document';
import { updateDocumentMeta } from '@documenso/lib/server-only/document-meta/upsert-document-meta';
import { verifyEmbeddingPresignToken } from '@documenso/lib/server-only/embedding-presign/verify-embedding-presign-token';
import { getEnvelopeWhereInput } from '@documenso/lib/server-only/envelope/get-envelope-by-id';
import { formatSigningLink } from '@documenso/lib/utils/recipients';
import { prisma } from '@documenso/prisma';
import { DocumentStatus, EnvelopeType } from '@prisma/client';

import { procedure } from '../trpc';
import {
  ZDistributeEmbeddingEnvelopeRequestSchema,
  ZDistributeEmbeddingEnvelopeResponseSchema,
} from './distribute-embedding-envelope.types';
import { resolveEmbeddingActorUserId } from './resolve-embedding-actor';

export const distributeEmbeddingEnvelopeRoute = procedure
  .input(ZDistributeEmbeddingEnvelopeRequestSchema)
  .output(ZDistributeEmbeddingEnvelopeResponseSchema)
  .mutation(async ({ input, ctx }) => {
    const { envelopeId, meta = {} } = input;

    ctx.logger.info({
      input: {
        envelopeId,
      },
    });

    const authorizationHeader = ctx.req.headers.get('authorization');

    const [presignToken] = (authorizationHeader || '').split('Bearer ').filter((s) => s.length > 0);

    if (!presignToken) {
      throw new AppError(AppErrorCode.UNAUTHORIZED, {
        message: 'No presign token provided',
      });
    }

    const apiToken = await verifyEmbeddingPresignToken({
      token: presignToken,
      scope: `envelopeId:${envelopeId}`,
    });

    const { envelopeWhereInput } = await getEnvelopeWhereInput({
      id: {
        type: 'envelopeId',
        id: envelopeId,
      },
      type: EnvelopeType.DOCUMENT,
      userId: apiToken.userId,
      teamId: apiToken.teamId,
    });

    const existingEnvelope = await prisma.envelope.findFirst({
      where: envelopeWhereInput,
      select: {
        id: true,
        status: true,
        userId: true,
      },
    });

    if (!existingEnvelope) {
      throw new AppError(AppErrorCode.NOT_FOUND, {
        message: 'Envelope not found',
      });
    }

    if (existingEnvelope.status !== DocumentStatus.DRAFT) {
      throw new AppError(AppErrorCode.INVALID_REQUEST, {
        message: 'Only draft documents can be distributed',
      });
    }

    const actorUserId = await resolveEmbeddingActorUserId({
      ownerUserId: existingEnvelope.userId,
      apiTokenUserId: apiToken.userId,
      teamId: apiToken.teamId,
    });

    if (Object.values(meta).some((value) => value !== undefined)) {
      await updateDocumentMeta({
        userId: actorUserId,
        teamId: apiToken.teamId,
        id: {
          type: 'envelopeId',
          id: envelopeId,
        },
        subject: meta.subject,
        message: meta.message,
        dateFormat: meta.dateFormat,
        timezone: meta.timezone,
        redirectUrl: meta.redirectUrl,
        distributionMethod: meta.distributionMethod,
        emailSettings: meta.emailSettings ?? undefined,
        language: meta.language,
        emailId: meta.emailId,
        emailReplyTo: meta.emailReplyTo,
        requestMetadata: ctx.metadata,
      });
    }

    const envelope = await sendDocument({
      userId: actorUserId,
      id: {
        type: 'envelopeId',
        id: envelopeId,
      },
      teamId: apiToken.teamId,
      requestMetadata: ctx.metadata,
    });

    return {
      success: true,
      id: envelope.id,
      recipients: envelope.recipients.map((recipient) => ({
        id: recipient.id,
        name: recipient.name,
        email: recipient.email,
        token: recipient.token,
        role: recipient.role,
        signingOrder: recipient.signingOrder,
        signingUrl: formatSigningLink(recipient.token),
      })),
    };
  });
