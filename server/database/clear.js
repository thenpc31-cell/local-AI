const { db } = require("./db");

// Delete all saved memories
const result = db.prepare("DELETE FROM memories").run();

console.log(`Deleted ${result.changes} memories.`);

// Verify remaining users
const users = db.prepare("SELECT * FROM users").all();

console.log("Users preserved:");
console.table(users);