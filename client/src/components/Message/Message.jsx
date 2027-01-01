import "./Message.css";

function Message({ message }) {
  return (
    <div className={`message ${message.role}`}>
      <div className="message-avatar">
        {message.role === "assistant" ? "✳" : "You"}
      </div>
      <div className="message-content">
        <span>{message.role === "assistant" ? "Assistant" : "You"}</span>
        <p>{message.content}</p>
      </div>
    </div>
  );
}

export default Message;
