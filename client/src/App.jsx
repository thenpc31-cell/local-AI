
import { useEffect, useRef, useState } from "react";

import Sidebar from "./components/Sidebar/Sidebar";
import Header from "./components/Header/Header";
import Chat from "./components/Chat/Chat";

import "./App.css";

const API_URL = "";

const welcomeMessage = {
  role: "assistant",
  content: "Hello! I'm your local AI assistant. How can I help you today?"
};

function App() {
  const [messages, setMessages] = useState([welcomeMessage]);
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);

  const [loading, setLoading] = useState(false);
  const [recording, setRecording] = useState(false);

  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const audioChunksRef = useRef([]);

  // Load existing chats when the application starts.
  useEffect(() => {
    async function loadMessages(chatId) {
      const response = await fetch(`${API_URL}/chats/${chatId}/messages`);
      if (!response.ok) throw new Error("Could not load messages.");
      const data = await response.json();
      setMessages(data.messages.length ? data.messages : [welcomeMessage]);
    }

    async function initializeChats() {
      try {
        const response = await fetch(`${API_URL}/chats`);

        if (!response.ok) {
          throw new Error("Could not load chats.");
        }

        const data = await response.json();

        if (data.chats.length > 0) {
          setChats(data.chats);
          setActiveChatId(data.chats[0].id);
          await loadMessages(data.chats[0].id);
        } else {
          await createNewChat();
        }
      } catch (error) {
        console.error("Chat initialization error:", error);
      }
    }

    initializeChats();

    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  // Create a new chat.
  async function createNewChat() {
    try {
      const response = await fetch(`${API_URL}/chats`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          title: "New Chat"
        })
      });

      if (!response.ok) {
        throw new Error("Could not create chat.");
      }

      const data = await response.json();

      setChats((previous) => [
        data.chat,
        ...previous
      ]);

      setActiveChatId(data.chat.id);
      setMessages([welcomeMessage]);

    } catch (error) {
      console.error("Create chat error:", error);
    }
  }

  // Switch between chats.
  async function selectChat(chatId) {
    if (loading) return;

    setActiveChatId(chatId);
    setMessages([]);
    try {
      const response = await fetch(`${API_URL}/chats/${chatId}/messages`);
      if (!response.ok) throw new Error("Could not load messages.");
      const data = await response.json();
      setMessages(data.messages.length ? data.messages : [welcomeMessage]);
    } catch (error) {
      console.error("Load messages error:", error);
      setMessages([welcomeMessage]);
    }
  }

  // Delete a chat.
  async function deleteChat(chatId) {
    try {
      const response = await fetch(`${API_URL}/chats/${chatId}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error("Could not delete chat.");
      }

      const updatedChats = chats.filter(
        (chat) => chat.id !== chatId
      );

      setChats(updatedChats);

      if (activeChatId === chatId) {
        if (updatedChats.length > 0) {
          await selectChat(updatedChats[0].id);
        } else {
          setActiveChatId(null);
          await createNewChat();
        }

        if (updatedChats.length === 0) setMessages([welcomeMessage]);
      }

    } catch (error) {
      console.error("Delete chat error:", error);
    }
  }

  async function renameChat(chatId, title) {
    const response = await fetch(`${API_URL}/chats/${chatId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title })
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Could not rename chat.");
    }

    setChats((previous) => previous.map((chat) => (
      chat.id === chatId ? { ...chat, title: data.chat.title } : chat
    )));
  }

  // Send a text message.
  async function sendMessage(message) {
    if (loading || recording || !activeChatId) return;

    setMessages((previous) => [
      ...previous,
      { role: "user", content: message }
    ]);

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
  message,
  chatId: activeChatId,
  history: messages
})
      });

      if (!response.ok) {
        throw new Error("Backend request failed.");
      }

      const data = await response.json();

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: data.message
        }
      ]);

    } catch (error) {
      console.error(error);

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: "Sorry, I couldn't connect to the local AI server."
        }
      ]);

    } finally {
      setLoading(false);
    }
  }

  // Process recorded audio.
  async function processRecording(audioBlob) {
    if (!audioBlob || audioBlob.size === 0) {
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: "I didn't receive any audio. Please try again."
        }
      ]);
      return;
    }

    if (!activeChatId) return;

    setLoading(true);

    setMessages((previous) => [
      ...previous,
      {
        role: "assistant",
        content: "Transcribing your audio..."
      }
    ]);

    try {
      const formData = new FormData();

      const extension = audioBlob.type.includes("mp4")
        ? "mp4"
        : "webm";

      formData.append("audio", audioBlob, `recording.${extension}`);
      formData.append("chatId", String(activeChatId));

      const response = await fetch(`${API_URL}/speech/transcribe`, {
        method: "POST",
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Voice processing failed.");
      }

      setMessages((previous) => [
        ...previous.slice(0, -1),
        {
          role: "user",
          content: data.transcription
        },
        {
          role: "assistant",
          content: data.answer
        }
      ]);

      if (data.audioUrl) {
        const audio = new Audio(`${API_URL}${data.audioUrl}`);

        audio.play().catch((error) => {
          console.warn("Automatic audio playback was blocked:", error);
        });
      }

    } catch (error) {
      console.error("Voice error:", error);

      setMessages((previous) => [
        ...previous.slice(0, -1),
        {
          role: "assistant",
          content: `Sorry, voice processing failed: ${error.message}`
        }
      ]);

    } finally {
      setLoading(false);
    }
  }

  // Start or stop recording.
  async function toggleRecording() {
    if (recorderRef.current?.state === "recording") {
      recorderRef.current.stop();
      return;
    }

    if (loading || !activeChatId) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true
      });

      streamRef.current = stream;
      audioChunksRef.current = [];

      let mimeType = "";

      if (MediaRecorder.isTypeSupported("audio/webm;codecs=opus")) {
        mimeType = "audio/webm;codecs=opus";
      } else if (MediaRecorder.isTypeSupported("audio/webm")) {
        mimeType = "audio/webm";
      } else if (MediaRecorder.isTypeSupported("audio/mp4")) {
        mimeType = "audio/mp4";
      }

      const recorder = new MediaRecorder(
        stream,
        mimeType ? { mimeType } : undefined
      );

      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType
        });

        stream.getTracks().forEach((track) => track.stop());

        streamRef.current = null;
        recorderRef.current = null;

        setRecording(false);

        await processRecording(audioBlob);
      };

      recorder.start();
      setRecording(true);

    } catch (error) {
      console.error("Microphone error:", error);

      setRecording(false);

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: "I couldn't access your microphone. Please check your browser permissions."
        }
      ]);
    }
  }

  return (
    <div className="app">
      <Sidebar
        chats={chats}
        activeChatId={activeChatId}
        onNewChat={createNewChat}
        onSelectChat={selectChat}
        onDeleteChat={deleteChat}
        onRenameChat={renameChat}
      />

      <main className="main">
        <Header />

        <Chat
          messages={messages}
          recording={recording}
          toggleRecording={toggleRecording}
          onSend={sendMessage}
          loading={loading}
        />
      </main>
    </div>
  );
}

export default App;
