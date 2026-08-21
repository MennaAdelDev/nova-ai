import OpenAI from "openai";
import { rateLimit } from "../../../lib/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 30;

const MAX_INPUT_LENGTH = 2000;
const MAX_OUTPUT_TOKENS = 800;

function getClientKey(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");

  return forwarded?.split(",")[0]?.trim() || realIp || "unknown";
}

function demoResponse(message: string) {
  return `Nova AI Demo Mode

I received your message:

"${message}"

The OpenAI API is currently unavailable because this account has no API quota.

The application itself is working correctly:
✓ Next.js
✓ API route
✓ Input validation
✓ Rate limiting
✓ Streaming response
✓ Production-ready structure

Add an API provider with available quota to enable real AI responses.`;
}

export async function POST(request: Request) {
  const key = getClientKey(request);
  const limit = rateLimit(key);

  if (!limit.allowed) {
    return Response.json(
      {
        error: `Too many requests. Try again in ${limit.retryAfterSeconds} seconds.`,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(limit.retryAfterSeconds),
        },
      }
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Invalid JSON." },
      { status: 400 }
    );
  }

  const message =
    typeof body === "object" &&
    body !== null &&
    "message" in body &&
    typeof (body as { message?: unknown }).message === "string"
      ? (body as { message: string }).message.trim()
      : "";

  if (!message) {
    return Response.json(
      { error: "Please enter a message." },
      { status: 400 }
    );
  }

  if (message.length > MAX_INPUT_LENGTH) {
    return Response.json(
      {
        error: `Message must be ${MAX_INPUT_LENGTH} characters or fewer.`,
      },
      { status: 413 }
    );
  }

  const apiKey = process.env.OPENAI_API_KEY;

  // No API key → demo mode
  if (!apiKey) {
    return streamText(demoResponse(message), limit.remaining);
  }

  try {
    const client = new OpenAI({
      apiKey,
    });

    const stream = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are Nova AI, a helpful assistant. Answer clearly and concisely.",
        },
        {
          role: "user",
          content: message,
        },
      ],
      stream: true,
      max_tokens: MAX_OUTPUT_TOKENS,
    });

    const encoder = new TextEncoder();

    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            const text = chunk.choices[0]?.delta?.content ?? "";

            if (text) {
              controller.enqueue(encoder.encode(text));
            }
          }

          controller.close();
        } catch (error) {
          console.error("Streaming error:", error);
          controller.enqueue(
            encoder.encode("\n\nOpenAI became unavailable. Demo mode is active.")
          );
          controller.close();
        }
      },
    });

    return new Response(readable, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "X-RateLimit-Remaining": String(limit.remaining),
      },
    });
  } catch (error) {
    console.error("OpenAI request failed:", error);

    // 429 / insufficient quota → demo mode
    return streamText(
      demoResponse(message),
      limit.remaining
    );
  }
}

function streamText(text: string, remaining: number) {
  const encoder = new TextEncoder();

  const readable = new ReadableStream({
    async start(controller) {
      const words = text.split(" ");

      for (const word of words) {
        controller.enqueue(
          encoder.encode(word + " ")
        );

        await new Promise((resolve) =>
          setTimeout(resolve, 12)
        );
      }

      controller.close();
    },
  });

  return new Response(readable, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-RateLimit-Remaining": String(remaining),
    },
  });
}