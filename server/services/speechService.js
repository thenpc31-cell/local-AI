
const { execFile } = require("child_process");
const { promisify } = require("util");
const path = require("path");
const fs = require("fs/promises");

const execFileAsync = promisify(execFile);

const WHISPER_DIR =
  "C:\\Users\\mike tost\\Desktop\\AI speach\\whisper.cpp";

const WHISPER_EXECUTABLE = path.join(
  WHISPER_DIR,
  "build",
  "bin",
  "Release",
  "whisper-cli.exe"
);

const WHISPER_MODEL = path.join(
  WHISPER_DIR,
  "ggml-base.en.bin"
);

async function transcribeAudio(audioPath) {
  // Create a WAV file alongside the uploaded recording.
  const wavPath = `${audioPath}.wav`;

  try {
    // Convert browser audio into 16 kHz, mono PCM WAV.
    await execFileAsync(
      "ffmpeg",
      [
        "-y",
        "-i", audioPath,
        "-ar", "16000",
        "-ac", "1",
        "-c:a", "pcm_s16le",
        wavPath
      ],
      {
        windowsHide: true,
        maxBuffer: 10 * 1024 * 1024
      }
    );

    // Send the converted WAV file to Whisper.
    const { stdout } = await execFileAsync(
      WHISPER_EXECUTABLE,
      [
        "-m", WHISPER_MODEL,
        "-f", wavPath,
        "-np",
        "-nt"
      ],
      {
        windowsHide: true,
        maxBuffer: 10 * 1024 * 1024
      }
    );

    return stdout.trim();

  } finally {
    // Remove the temporary converted WAV file.
    await fs.unlink(wavPath).catch(() => {});
  }
}

module.exports = { transcribeAudio };
