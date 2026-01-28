import { Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { AppError } from './errorHandler.js';
import crypto from 'crypto';

const IDEMPOTENCY_KEY_HEADER = 'x-idempotency-key';
const KEY_EXPIRY_HOURS = 24;

function hashBody(body: unknown): string {
  return crypto.createHash('sha256').update(JSON.stringify(body)).digest('hex');
}

export async function idempotencyMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const idempotencyKey = req.headers[IDEMPOTENCY_KEY_HEADER] as string | undefined;

  if (!idempotencyKey) {
    throw new AppError(400, 'X-Idempotency-Key header is required');
  }

  // Validate UUID format
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(idempotencyKey)) {
    throw new AppError(400, 'X-Idempotency-Key must be a valid UUID');
  }

  const bodyHash = hashBody(req.body);

  // Check if key exists
  const existingKey = await prisma.idempotencyKey.findUnique({
    where: { key: idempotencyKey },
  });

  if (existingKey) {
    // Check if expired
    if (existingKey.expiresAt < new Date()) {
      // Delete expired key and continue
      await prisma.idempotencyKey.delete({
        where: { key: idempotencyKey },
      });
    } else {
      // Key exists and not expired
      const storedResponse = existingKey.response as { bodyHash: string; data: unknown; statusCode: number };

      if (storedResponse.bodyHash !== bodyHash) {
        throw new AppError(409, 'Duplicate request with different body');
      }

      // Return cached response
      res.status(storedResponse.statusCode).json(storedResponse.data);
      return;
    }
  }

  // Store the key and body hash for later use
  res.locals.idempotencyKey = idempotencyKey;
  res.locals.bodyHash = bodyHash;

  next();
}

export async function storeIdempotencyResponse(
  key: string,
  bodyHash: string,
  statusCode: number,
  data: Record<string, unknown>
): Promise<void> {
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + KEY_EXPIRY_HOURS);

  await prisma.idempotencyKey.create({
    data: {
      key,
      response: {
        bodyHash,
        statusCode,
        data,
      } as Prisma.InputJsonValue,
      expiresAt,
    },
  });
}
