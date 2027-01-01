const express = require("express");
const aiContrller = require("../controllers/chatController")
const router = express.Router();

router.post('/', aiContrller.message);

module.exports = router;