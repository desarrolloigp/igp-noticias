import { z } from "zod";

const timestampSchema = z.string().datetime({ offset: true });

export const telegramSourceMessageSchema = z.object({
  sourceName: z.string().min(1),
  chatId: z.string().min(1),
  messageId: z.string().min(1),
  text: z.string().max(20_000).nullable(),
  sourceUrl: z.url().nullable(),
  sourcePublishedAt: timestampSchema.nullable(),
  hasMedia: z.boolean(),
});

export type TelegramSourceMessage = z.infer<typeof telegramSourceMessageSchema>;

export type NormalizedTelegramMessage =
  | {
      status: "needs_review";
      reason: "editorial_review_required" | "media_requires_manual_review";
      idempotencyKey: string;
      source: {
        platform: "telegram";
        sourceName: string;
        chatId: string;
        messageId: string;
        sourceUrl: string | null;
        sourcePublishedAt: string | null;
        capturedAt: string;
      };
      rawText: string;
    }
  | {
      status: "rejected";
      reason: "empty_message";
      idempotencyKey: string;
      source: {
        platform: "telegram";
        sourceName: string;
        chatId: string;
        messageId: string;
        sourceUrl: string | null;
        sourcePublishedAt: string | null;
        capturedAt: string;
      };
      rawText: "";
    };

export function stripBreakFlowDetected(text: string): string {
  return text
    .replace(/break\s+flow\s+detected/gi, "")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function normalizeTelegramMessage(
  input: TelegramSourceMessage,
  capturedAt: string,
): NormalizedTelegramMessage {
  const message = telegramSourceMessageSchema.parse(input);
  const capturedTimestamp = timestampSchema.parse(capturedAt);
  const rawText = message.text ? stripBreakFlowDetected(message.text) : "";
  const source = {
    platform: "telegram" as const,
    sourceName: message.sourceName,
    chatId: message.chatId,
    messageId: message.messageId,
    sourceUrl: message.sourceUrl,
    sourcePublishedAt: message.sourcePublishedAt,
    capturedAt: capturedTimestamp,
  };
  const idempotencyKey = `telegram:${encodeURIComponent(message.chatId)}:${encodeURIComponent(message.messageId)}`;

  if (!rawText && !message.hasMedia) {
    return {
      status: "rejected",
      reason: "empty_message",
      idempotencyKey,
      source,
      rawText: "",
    };
  }

  return {
    status: "needs_review",
    reason: rawText ? "editorial_review_required" : "media_requires_manual_review",
    idempotencyKey,
    source,
    rawText,
  };
}
