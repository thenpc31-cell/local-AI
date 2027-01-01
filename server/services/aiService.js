
const EventEmitter = require("events");
const { getMemoryContext } = require("./memoryService");

const event = new EventEmitter();

async function generateAnswer(message, chatId, history = []) {
  event.emit("thinking");

  try {
    const memories = getMemoryContext(chatId);

    const systemPrompt = `
You are a helpful, intelligent, and natural AI assistant.

Communication style:
- Use clear, natural conversational English.
- Be friendly and professional.
- Never use emojis.
- Avoid Markdown formatting.
- Give detailed explanations when appropriate.

Memories belonging to this chat:
${memories || "No saved memories yet."}

Use the conversation history and memories to maintain context.
Never claim that you don't know something the user already told you in this conversation.
`;

    const response = await fetch("http://localhost:11434/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "qwen3:4b",
        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          ...history,
          {
            role: "user",
            content: message
          }
        ],
        stream: false
      })
    });

    if (!response.ok) {
      throw new Error(`Ollama returned ${response.status}`);
    }

    const data = await response.json();

    return data.message.content.trim();

  } finally {
    event.emit("dontThinking");
  }
}

module.exports = {
  generateAnswer,
  event
};
