const { db } = require("./db");

// Retrieve all chats
const chats = db.prepare(`
  SELECT * FROM chats
  ORDER BY created_at DESC
`).all();

// Retrieve all memories with their associated chat titles
const memories = db.prepare(`
  SELECT
    memories.id,
    memories.chat_id,
    chats.title AS chat_title,
    memories.content,
    memories.category,
    memories.importance,
    memories.created_at
  FROM memories
  LEFT JOIN chats ON memories.chat_id = chats.id
  ORDER BY memories.importance DESC, memories.created_at ASC
`).all();

console.log("\n========== CHATS ==========");
console.table(chats);

console.log("\n========== MEMORIES ==========");
console.table(memories);

console.log("\n========== DATABASE SUMMARY ==========");
console.log(`Total chats: ${chats.length}`);
console.log(`Total memories: ${memories.length}`);
