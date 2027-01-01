
const { execFile } = require("child_process");
const { promisify } = require("util");
const path = require("path");
const fs = require("fs/promises");

const execFileAsync = promisify(execFile);

const PIPER_EXECUTABLE = path.join(
  __dirname,
  "../../.venv/Scripts/piper.exe"
);

const VOICE_MODEL = path.join(
  __dirname,
  "../../piper/voices/en_US-joe-medium.onnx"
);

const OUTPUT_DIR = path.join(
  __dirname,
  "../uploads/audio"
);

async function generateSpeech(text) {
  await fs.mkdir(OUTPUT_DIR, { recursive: true });

  const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;

  const inputFile = path.join(
    OUTPUT_DIR,
    `speech-${id}.txt`
  );

  const outputFile = path.join(
    OUTPUT_DIR,
    `speech-${id}.wav`
  );

  try {
    await fs.writeFile(inputFile, text, "utf8");

    await execFileAsync(
      PIPER_EXECUTABLE,
      [
        "--model", VOICE_MODEL,
        "--input-file", inputFile,
        "--output_file", outputFile
      ],
      {
        windowsHide: true,
        maxBuffer: 10 * 1024 * 1024
      }
    );

    return outputFile;

  } finally {
    await fs.unlink(inputFile).catch(() => {});
  }
}

module.exports = { generateSpeech };
