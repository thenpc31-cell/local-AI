
const {
  addMemory,
  readMemory,
  deleteMemory
} = require("../database/db");

// Save a new memory
function saveMemory(chatId, content, category = "general", importance = 5) {
  if (!chatId || !content || !content.trim()) {
    throw new Error("Chat ID and memory content are required.");
  }

  if (importance < 1 || importance > 10) {
    throw new Error("Importance must be between 1 and 10.");
  }

  return addMemory(
    chatId,
    content.trim(),
    category,
    importance
  );
}

// Retrieve all memories belonging to a chat
function getMemories(chatId) {
  if (!chatId) {
    throw new Error("Chat ID is required.");
  }

  return readMemory(chatId);
}

// Convert memories into context for Ollama
function getMemoryContext(chatId) {
  const memories = getMemories(chatId);

  if (memories.length === 0) {
    return "";
  }

  return memories
    .map(memory => `- ${memory.content}`)
    .join("\n");
}

// Delete a specific memory from a chat
function removeMemory(memoryId, chatId) {
  return deleteMemory(memoryId, chatId);
}

module.exports = {
  saveMemory,
  getMemories,
  getMemoryContext,
  removeMemory
};
