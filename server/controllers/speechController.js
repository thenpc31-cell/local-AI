const speechService = require("../services/speechService");
const aiService = require("../services/aiService");
const voiceService = require("../services/voiceService");
const { addMessage, getMessages } = require("../database/db");

const path = require("path");
const fs = require("fs/promises");

async function transcribe(req, res) {
  if (!req.file) {
    return res.status(400).json({
      error: "Please upload an audio file."
    });
  }

  let audioPath;
  const chatId = Number(req.body.chatId);

  if (!Number.isInteger(chatId) || chatId <= 0) {
    await fs.unlink(req.file.path).catch(() => {});
    return res.status(400).json({ error: "A valid chatId is required." });
  }

  try {
    // Audio → Text (Whisper)
    const transcription =
      await speechService.transcribeAudio(req.file.path);

    if (!transcription.trim()) {
      return res.status(422).json({
        error: "No speech detected."
      });
    }

    // Text → AI response (Ollama)
    addMessage(chatId, "user", transcription.trim());
    const answer = await aiService.generateAnswer(
      transcription.trim(),
      chatId,
      getMessages(chatId).slice(0, -1)
    );
    addMessage(chatId, "assistant", answer);

    // AI response → Audio (Piper)
    const cleanAnswer = answer
  .replace(/\*\*/g, "")
  .replace(/\*/g, "")
  .replace(/__/g, "")
  .replace(/_/g, "")
  .replace(/#{1,6}\s?/g, "")
  .replace(/`+/g, "")
  .replace(/[\p{Extended_Pictographic}\p{Emoji_Component}]/gu, "")
  .replace(/\s+/g, " ")
  .trim();

const audioPath = await voiceService.generateSpeech(cleanAnswer);

    // Return results
    res.json({
      transcription,
      answer,
      audioUrl: `/audio/${path.basename(audioPath)}`
    });

  } catch (error) {
    console.error("Voice processing error:", error);

    res.status(500).json({
      error: "Voice processing failed."
    });

  } finally {
    // Delete uploaded recording
    await fs.unlink(req.file.path).catch(() => {});
  }
}

module.exports = { transcribe };
