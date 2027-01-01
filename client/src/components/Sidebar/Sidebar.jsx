
import "./Sidebar.css";

function Sidebar({
  chats,
  activeChatId,
  onNewChat,
  onSelectChat,
  onDeleteChat,
  onRenameChat
}) {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="brand">
          <div className="brand-icon">✳</div>
          <span>Local AI</span>
        </div>
      </div>

      <button
        className="new-chat"
        type="button"
        onClick={onNewChat}
      >
        <span className="new-chat-icon" aria-hidden="true">+</span>
        <span>New chat</span>
      </button>

      <nav className="sidebar-nav" aria-label="Main navigation">
        <div className="sidebar-section">
          <p className="section-label">Workspace</p>

          <div className="sidebar-item active" aria-current="page">
            <span className="sidebar-item-icon" aria-hidden="true">✳</span>
            <span>Voice assistant</span>
          </div>

          <div className="sidebar-item">
            <span className="sidebar-item-icon history-icon" aria-hidden="true">◷</span>
            <span>History</span>
          </div>
        </div>

        <div className="sidebar-section">
          <p className="section-label">Your chats</p>

          {chats.map((chat) => (
            <div
              key={chat.id}
              className={`sidebar-item chat-row ${
                activeChatId === chat.id ? "active" : ""
              }`}
            >
              <button
                type="button"
                className="chat-select"
                onClick={() => onSelectChat(chat.id)}
                title={chat.title}
              >
                <span className="sidebar-item-icon" aria-hidden="true">
                  ◷
                </span>

                <span>{chat.title}</span>
              </button>

              <button
                type="button"
                className="edit-chat"
                title={`Edit ${chat.title}`}
                aria-label={`Edit ${chat.title}`}
                onClick={() => {
                  const title = window.prompt("Rename chat", chat.title);
                  if (title !== null && title.trim()) {
                    onRenameChat(chat.id, title.trim()).catch((error) => {
                      window.alert(error.message);
                    });
                  }
                }}
              >
                Edit
              </button>

              <button
                type="button"
                className="delete-chat"
                title="Delete chat"
                aria-label={`Delete ${chat.title}`}
                onClick={() => {
                  if (window.confirm("Delete this chat and its memories?")) {
                    onDeleteChat(chat.id);
                  }
                }}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </nav>

      <div className="sidebar-bottom">
        <div className="connection">
          <span className="status-dot" />

          <div>
            <strong>Local server</strong>
            <small>Running on this device</small>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
