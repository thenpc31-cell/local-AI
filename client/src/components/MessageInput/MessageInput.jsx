
import { useState } from "react";
import "./MessageInput.css";

function MessageInput({ onSend, disabled }) {
  const [message, setMessage] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    const trimmedMessage = message.trim();

    if (!trimmedMessage || disabled) return;

    onSend(trimmedMessage);
    setMessage("");
  }

  return (
    <form className="message-input" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Message your assistant..."
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        disabled={disabled}
      />

      <button
        type="submit"
        disabled={!message.trim() || disabled}
        aria-label="Send message"
      >
        ↑
      </button>
    </form>
  );
}

export default MessageInput;
