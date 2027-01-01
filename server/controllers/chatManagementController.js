
const {
  createChat,
  getChats,
  deleteChat,
  renameChat
} = require("../database/db");

// Create a new chat
function create(req, res) {
  try {
    const title = req.body.title || "New Chat";

    const chatId = createChat(title);

    res.status(201).json({
      message: "Chat created successfully.",
      chat: {
        id: chatId,
        title
      }
    });

  } catch (error) {
    console.error("Create chat error:", error);

    res.status(500).json({
      error: "Could not create chat."
    });
  }
}

// Get all chats
function list(req, res) {
  try {
    const chats = getChats();

    res.json({ chats });

  } catch (error) {
    console.error("List chats error:", error);

    res.status(500).json({
      error: "Could not retrieve chats."
    });
  }
}

function updateTitle(req, res) {
  const chatId = Number(req.params.id);
  const title = typeof req.body.title === "string" ? req.body.title.trim() : "";

  if (!Number.isInteger(chatId) || chatId <= 0) {
    return res.status(400).json({ error: "Invalid chat ID." });
  }

  if (!title || title.length > 100) {
    return res.status(400).json({
      error: "Chat title must be between 1 and 100 characters."
    });
  }

  try {
    const result = renameChat(chatId, title);
    if (result.changes === 0) {
      return res.status(404).json({ error: "Chat not found." });
    }

    res.json({ chat: { id: chatId, title } });
  } catch (error) {
    console.error("Rename chat error:", error);
    res.status(500).json({ error: "Could not rename chat." });
  }
}

// Delete a chat and its memories
function remove(req, res) {
  try {
    const chatId = Number(req.params.id);

    if (!Number.isInteger(chatId) || chatId <= 0) {
      return res.status(400).json({
        error: "Invalid chat ID."
      });
    }

    const result = deleteChat(chatId);

    if (result.changes === 0) {
      return res.status(404).json({
        error: "Chat not found."
      });
    }

    res.json({
      message: "Chat deleted successfully."
    });

  } catch (error) {
    console.error("Delete chat error:", error);

    res.status(500).json({
      error: "Could not delete chat."
    });
  }
}

module.exports = {
  create,
  list,
  updateTitle,
  remove
};
