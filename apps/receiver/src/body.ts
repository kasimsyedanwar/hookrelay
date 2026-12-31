import type { IncomingMessage } from "node:http";

const maxBytes = 64 * 1024;

export class BodyTooLargeError extends Error {}
export class InvalidJsonError extends Error {}

export async function readBody(request: IncomingMessage): Promise<string> {
  const chunks: Buffer[] = [];
  let size = 0;

  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    size += chunk.length;

    if (size > maxBytes) {
      throw new BodyTooLargeError();
    }

    chunks.push(chunk);
  }

  return Buffer.concat(chunks).toString("utf8");
}

export function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    throw new InvalidJsonError();
  }
}