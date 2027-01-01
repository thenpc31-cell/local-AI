
const memoryService = require("../services/memoryService");
const { createChat, db } = require("./db");

// Create a test chat
const chatId = createChat("Memory Service Test");

// Save memories
memoryService.saveMemory(
  chatId,
  "The user enjoys programming.",
  "interests",
  8
);

memoryService.saveMemory(
  chatId,
  "The user prefers detailed explanations.",
  "preferences",
  9
);

// Retrieve memories
console.log("\nRetrieved memories:");
console.log(memoryService.getMemories(chatId));

// Retrieve formatted context
console.log("\nContext for Ollama:");
console.log(memoryService.getMemoryContext(chatId));

// Close database
db.close();
