
const Database = require("better-sqlite3");
const path = require("path");

const dbPath = path.join(__dirname, "assistant.db");

const db = new Database(dbPath);

db.pragma("foreign_keys = ON");

// Chat functions

function createChat(title = "New Chat") {
  const result = db
    .prepare("INSERT INTO chats (title) VALUES (?)")
    .run(title);

  return result.lastInsertRowid;
}

function getChats() {
  return db
    .prepare("SELECT * FROM chats ORDER BY created_at DESC")
    .all();
}

function deleteChat(chatId) {
  return db
    .prepare("DELETE FROM chats WHERE id = ?")
    .run(chatId);
}

function renameChat(chatId, title) {
  return db
    .prepare("UPDATE chats SET title = ? WHERE id = ?")
    .run(title, chatId);
}

function addMessage(chatId, role, content) {
  return db
    .prepare(`
      INSERT INTO messages (chat_id, role, content)
      VALUES (?, ?, ?)
    `)
    .run(chatId, role, content);
}

function getMessages(chatId) {
  return db
    .prepare(`
      SELECT role, content, created_at
      FROM messages
      WHERE chat_id = ?
      ORDER BY id ASC
    `)
    .all(chatId);
}

// Memory functions

function addMemory(chatId, content, category = "general", importance = 5) {
  return db
    .prepare(`
      INSERT INTO memories (chat_id, content, category, importance)
      VALUES (?, ?, ?, ?)
    `)
    .run(chatId, content, category, importance);
}

function readMemory(chatId) {
  return db
    .prepare(`
      SELECT * FROM memories
      WHERE chat_id = ?
      ORDER BY importance DESC, created_at ASC
    `)
    .all(chatId);
}

function deleteMemory(memoryId, chatId) {
  return db
    .prepare(`
      DELETE FROM memories
      WHERE id = ? AND chat_id = ?
    `)
    .run(memoryId, chatId);
}

module.exports = {
  db,
  createChat,
  getChats,
  deleteChat,
  renameChat,
  addMessage,
  getMessages,
  addMemory,
  readMemory,
  deleteMemory
};
