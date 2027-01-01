const {db} = require("./db");

// Retrieve all users
const users = db.prepare("SELECT * FROM users").all();

// Retrieve all memories
const memories = db.prepare("SELECT * FROM memories").all();

console.log("\n--- USERS ---");
console.table(users);

console.log("\n--- MEMORIES ---");
console.table(memories);