const express = require("express");
const cors = require("cors");
const path = require("path");

require("./database/init");

const aiRoutes = require("./routes/chatRoutes");
const speechRoutes = require("./routes/speechRoutes");
const chatManagementRoutes = require("./routes/chatManagementRoutes");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use("/chats", chatManagementRoutes);

app.use(
  "/audio",
  express.static(path.join(__dirname, "uploads/audio"))
);

app.use("/chat", aiRoutes);
app.use("/speech", speechRoutes);

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
