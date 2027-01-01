
const {
  createChat,
  getChats,
  deleteChat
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
  remove
};
