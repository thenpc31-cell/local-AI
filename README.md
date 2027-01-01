# Local AI Speech Assistant

A locally run chat assistant with persistent conversations and optional voice input and spoken responses. Chat replies are generated with Ollama; voice input is transcribed with Whisper.cpp, and assistant replies can be spoken with Piper.

## Features

- Chat with a local Ollama model.
- Create, rename, switch between, and delete saved conversations.
- Record audio in the browser, transcribe it, get an assistant response, and play the response aloud.
- Store conversations in a local SQLite database.

## Technology

React, Vite, Node.js, Express, SQLite (via `better-sqlite3`), Ollama, Whisper.cpp, Piper, and FFmpeg.

## Project layout

```text
.
├── client/                 # React and Vite frontend
├── server/                 # Express API and SQLite database code
│   ├── controllers/
│   ├── database/
│   ├── routes/
│   └── services/
├── whisper.cpp/            # Local Whisper.cpp checkout/build and model (not tracked)
├── piper/                  # Local Piper voice model (not tracked)
├── .venv/                  # Local Python environment with Piper (not tracked)
└── README.md
```

`server/database/assistant.db` is created automatically when the backend starts. It and uploaded/generated audio are local runtime data and should stay out of version control.

## Prerequisites (Windows)

- Windows 10 or 11, Git, and a current Node.js LTS release (npm is included).
- Python 3 and CMake plus a C++ compiler such as Visual Studio Build Tools with the **Desktop development with C++** workload, for building Whisper.cpp.
- Ollama, FFmpeg, Whisper.cpp, and Piper as described below.

Clone the repository, then install the JavaScript packages in both project folders:

```powershell
cd path\to\the\project
cd server
npm install
cd ..\client
npm install
cd ..
```

The Whisper.cpp source/build, Whisper and Piper models, `.venv`, and both `node_modules` directories are local runtime dependencies. They are intentionally not committed to GitHub; install or download them separately using the steps below. The application expects them at the project-relative locations shown here.

## Configure Ollama

1. Install Ollama for Windows from [ollama.com/download](https://ollama.com/download).
2. Start Ollama if it is not already running, then download the model used by this application:

   ```powershell
   ollama pull qwen3:4b
   ```

The backend sends chat requests to `http://localhost:11434/api/chat` and uses the `qwen3:4b` model. Keep Ollama running while using the app.

## Set up Whisper.cpp

The backend expects the Whisper.cpp checkout in `whisper.cpp/`, the Windows executable at `whisper.cpp/build/bin/Release/whisper-cli.exe`, and the model at `whisper.cpp/ggml-base.en.bin`.

1. Install Git, CMake, and Visual Studio Build Tools with the C++ workload if they are not already installed.
2. From the project root, clone and build Whisper.cpp:

   ```powershell
   git clone https://github.com/ggml-org/whisper.cpp.git
   cd whisper.cpp
   cmake -B build
   cmake --build build --config Release
   ```

3. Confirm that `build\bin\Release\whisper-cli.exe` exists. If your CMake generator puts the executable in a different location, place/copy the matching executable at the path above (or adjust the service path for your build).
4. In Git Bash (installed with Git for Windows), download the English base model with Whisper.cpp's script, then put it where the service expects it:

   ```bash
   bash ./models/download-ggml-model.sh base.en
   cp ./models/ggml-base.en.bin ./ggml-base.en.bin
   ```

See the [Whisper.cpp project instructions](https://github.com/ggml-org/whisper.cpp) if the build or model script differs in a future release.

## Set up Piper and its voice

The backend runs `.venv\Scripts\piper.exe` and loads `piper\voices\en_US-joe-medium.onnx`. Piper models also need the matching `.onnx.json` file beside the `.onnx` file.

From the project root, create the virtual environment and install Piper:

```powershell
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install --upgrade pip
.\.venv\Scripts\python.exe -m pip install piper-tts
New-Item -ItemType Directory -Force .\piper\voices | Out-Null
```

Download `en_US-joe-medium.onnx` and its matching `en_US-joe-medium.onnx.json` from the [Piper voices repository](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/joe/medium), then place both files in `piper\voices\`. Check the voice/model license on its source before redistribution. Verify the CLI exists with:

```powershell
Test-Path .\.venv\Scripts\piper.exe
```

## Install FFmpeg

Install a Windows FFmpeg build using the [FFmpeg download page](https://ffmpeg.org/download.html), then add the directory containing `ffmpeg.exe` to your Windows `PATH`. Open a new PowerShell window and verify:

```powershell
ffmpeg -version
```

The backend calls `ffmpeg` by name to convert recorded audio to 16 kHz mono WAV before transcription.

## Run the application

Open two PowerShell windows from the project root. Start the backend in the first:

```powershell
cd server
npm start
```

For backend development with automatic restart, use `npm run dev` instead. Start the Vite frontend in the second:

```powershell
cd client
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). The frontend proxies its API requests to the backend at `http://localhost:3000`.

## API endpoints

The Express backend listens on port **3000**. The Vite development server proxies these paths to it.

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/chat` | Send a chat message (`message`, `chatId`, and optional `history` JSON fields). |
| `POST` | `/chats` | Create a conversation (optional `title`). |
| `GET` | `/chats` | List conversations. |
| `GET` | `/chats/:id/messages` | Get messages for a conversation. |
| `PATCH` | `/chats/:id` | Rename a conversation (`title`). |
| `DELETE` | `/chats/:id` | Delete a conversation. |
| `POST` | `/speech/transcribe` | Upload recorded audio as multipart field `audio`, with `chatId`; returns transcription, answer, and audio URL. |
| `GET` | `/audio/:filename` | Serve generated speech audio. |

## Troubleshooting

- **Backend exits or says it cannot find a module:** run `npm install` in `server` and start it from that directory with `npm start`.
- **Frontend cannot connect to the API:** make sure the backend is running on port 3000 and Ollama is running. Use the Vite URL on port 5173 for the frontend.
- **Ollama reports a missing model or connection error:** run `ollama pull qwen3:4b` and confirm Ollama is running at `localhost:11434`.
- **Whisper executable or model not found:** check the exact paths in the Whisper.cpp setup section, especially the `Release` build folder and the model file at the root of `whisper.cpp`.
- **FFmpeg cannot be spawned:** ensure the folder containing `ffmpeg.exe` is on `PATH`, then restart the terminal and backend.
- **Piper executable or voice not found:** reinstall `piper-tts` in the project `.venv` and confirm both voice files are under `piper\voices` with the expected names.
- **Microphone unavailable:** allow microphone access for the browser and use a supported browser. The browser may require a secure context; localhost is treated as secure for development.
- **Native SQLite package fails to install:** install the supported Node.js LTS release and Windows C++ Build Tools, then retry `npm install` in `server`.
