
const aiService = require("../services/aiService");
const { addMessage, getMessages } = require("../database/db");

async function message(req, res) {
  const { message, chatId } = req.body;

  if (!message || typeof message !== "string" || !message.trim()) {
    return res.status(400).json({
      error: 'Invalid input: "message" is required and must be a string.'
    });
  }

  if (!Number.isInteger(Number(chatId)) || Number(chatId) <= 0) {
    return res.status(400).json({
      error: "A valid chatId is required."
    });
  }

  try {
   const history = Array.isArray(req.body.history)
  ? req.body.history.filter(
      (item) =>
        ["user", "assistant"].includes(item.role) &&
        typeof item.content === "string"
    )
  : [];

addMessage(Number(chatId), "user", message.trim());

const answer = await aiService.generateAnswer(
  message.trim(),
  Number(chatId),
  history
);
    addMessage(Number(chatId), "assistant", answer);
    res.json({
      message: answer
    });

  } catch (error) {
    console.error("Chat controller error:", error);

    res.status(500).json({
      error: "Failed to generate an AI response."
    });
  }
}

function listMessages(req, res) {
  const chatId = Number(req.params.id);

  if (!Number.isInteger(chatId) || chatId <= 0) {
    return res.status(400).json({ error: "Invalid chat ID." });
  }

  try {
    res.json({ messages: getMessages(chatId) });
  } catch (error) {
    console.error("List messages error:", error);
    res.status(500).json({ error: "Could not retrieve messages." });
  }
}

module.exports = {
  message,
  listMessages
};
