
import { Codex } from "@openai/codex-sdk";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  if (!body?.task || typeof body.task !== "string") {
    throw createError({
      statusCode: 400,
      statusMessage: "Task không hợp lệ",
    });
  }

  const codex = new Codex();

  const thread = codex.startThread({
    workingDirectory: process.cwd(),
    sandboxMode: "workspace-write",
  });

  const result = await thread.run(body.task);

  console.log("result", result);

  return {
    threadId: thread.id,
    status: "completed",
    result: result.finalResponse,
  };
});
