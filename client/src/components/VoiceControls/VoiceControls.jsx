import "./VoiceControls.css";

function VoiceControls({ recording, toggleRecording }) {
  return (
    <div className="voice-area">
      <button
        className={`mic-button ${recording ? "active" : ""}`}
        onClick={toggleRecording}
        type="button"
        aria-label={recording ? "Stop recording" : "Start recording"}
        title={recording ? "Stop recording" : "Start recording"}
      >
        {recording ? "■" : "🎙"}
      </button>
    </div>
  );
}

export default VoiceControls;
