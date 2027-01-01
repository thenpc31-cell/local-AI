
const express = require("express");

const controller = require(
  "../controllers/chatManagementController"
);
const chatController = require("../controllers/chatController");

const router = express.Router();

router.post("/", controller.create);
router.get("/", controller.list);
router.get("/:id/messages", chatController.listMessages);
router.patch("/:id", controller.updateTitle);
router.delete("/:id", controller.remove);

module.exports = router;
