
import Message from "../Message/Message";
import VoiceControls from "../VoiceControls/VoiceControls";
import MessageInput from "../MessageInput/MessageInput";

import "./Chat.css";

function Chat({
  messages,
  recording,
  toggleRecording,
  onSend,
  loading
}) {
  return (
    <section className="conversation">
      <div className="welcome">
        <div className="welcome-icon">✳</div>
        <h1>Your personal assistant.</h1>
        <p>
          A private AI experience, powered entirely by your local machine.
        </p>
      </div>

      <div className="messages">
        {messages.map((message, index) => (
          <Message key={index} message={message} />
        ))}

        {loading && (
          <div className="loading-message">
            Assistant is thinking...
          </div>
        )}
      </div>

      <div className="chat-input-area">
        <MessageInput onSend={onSend} disabled={loading} />

        <VoiceControls
          recording={recording}
          toggleRecording={toggleRecording}
        />
      </div>
    </section>
  );
}

export default Chat;
