// src/app/api/verify/route.ts
// Streaming SSE endpoint — proxies to Python FastAPI backend
// Falls back to a mock pipeline when PYTHON_BACKEND_URL is not configured

import { NextRequest } from "next/server";

const BACKEND =
  process.env.PYTHON_BACKEND_URL ?? "http://localhost:8000";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const skipSubmit = formData.get("skip_submit") === "true";

  // Forward multipart to Python backend
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      function send(obj: object) {
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify(obj)}\n\n`)
        );
      }

      try {
        const backendForm = new FormData();
        const imageFile = formData.get("image");
        if (!imageFile || typeof imageFile === "string") {
          send({ stage: "error", error: "No image file provided." });
          controller.close();
          return;
        }
        backendForm.append("image", imageFile);
        backendForm.append("skip_submit", String(skipSubmit));

        const resp = await fetch(`${BACKEND}/api/verify/stream`, {
          method: "POST",
          body: backendForm,
          signal: AbortSignal.timeout(300_000),
        });

        if (!resp.ok || !resp.body) {
          const text = await resp.text().catch(() => "Unknown error");
          send({
            stage: "error",
            error: `Backend error ${resp.status}: ${text.slice(0, 200)}`,
          });
          controller.close();
          return;
        }

        // Stream SSE lines from Python backend directly to client
        const reader = resp.body.getReader();
        const dec = new TextDecoder();
        let buf = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });

          const lines = buf.split("\n");
          buf = lines.pop() ?? "";

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              controller.enqueue(encoder.encode(line + "\n\n"));
            }
          }
        }
      } catch (err: unknown) {
        const msg =
          err instanceof Error ? err.message : "Connection to backend failed";
        send({
          stage: "error",
          error: `${msg}\n\nEnsure the Python backend is running: python backend.py`,
        });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
