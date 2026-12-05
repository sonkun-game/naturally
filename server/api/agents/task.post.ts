import { Codex } from "@openai/codex-sdk";

const codex = new Codex();

export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  const { agentId, task } = body;

  if (agentId !== "codex-developer") {
    throw createError({
      statusCode: 400,
      statusMessage: "Agent không tồn tại",
    });
  }

  const thread = codex.startThread({
    sandboxMode: "workspace-write",
  });

  const result = await thread.run(task);

  return {
    agentId,
    threadId: thread.id,
    status: "completed",
    result: result.finalResponse,
  };
});