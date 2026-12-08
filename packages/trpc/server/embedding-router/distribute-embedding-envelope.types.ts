import type { z } from 'zod';
import {
  ZDistributeEnvelopeRequestSchema,
  ZDistributeEnvelopeResponseSchema,
} from '../envelope-router/distribute-envelope.types';

export const ZDistributeEmbeddingEnvelopeRequestSchema = ZDistributeEnvelopeRequestSchema;

export const ZDistributeEmbeddingEnvelopeResponseSchema = ZDistributeEnvelopeResponseSchema;

export type TDistributeEmbeddingEnvelopeRequest = z.infer<typeof ZDistributeEmbeddingEnvelopeRequestSchema>;
export type TDistributeEmbeddingEnvelopeResponse = z.infer<typeof ZDistributeEmbeddingEnvelopeResponseSchema>;
