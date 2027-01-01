
const {
  db,
  createChat,
  getChats,
  addMemory,
  readMemory
} = require("./db");

// Initialize tables
require("./init");

// Create test chats
const chat1 = createChat("Programming");
const chat2 = createChat("University");

// Add separate memories
addMemory(chat1, "The user is learning Node.js.", "interests", 8);
addMemory(chat2, "The user studies electrical engineering.", "education", 9);

console.log("\nChats:");
console.log(getChats());

console.log("\nProgramming memories:");
console.log(readMemory(chat1));

console.log("\nUniversity memories:");
console.log(readMemory(chat2));

// Close database
db.close();
