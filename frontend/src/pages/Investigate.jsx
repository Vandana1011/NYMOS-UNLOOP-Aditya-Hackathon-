
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Link2, ImagePlus, FileText, UploadCloud, LockKeyhole } from "lucide-react";
import "./Investigate.css";

export default function Investigate() {
  const navigate = useNavigate();
  const [method, setMethod] = useState("screenshot");
  const [url, setUrl] = useState("");
  const [text, setText] = useState("");
  const [image, setImage] = useState(null);
  const [error, setError] = useState("");

  const handleScan = (event) => {
    event.preventDefault();
    setError("");

    if (method === "link" && !url.trim()) {
      setError("Please enter an advertisement URL.");
      return;
    }

    if (method === "text" && !text.trim()) {
      setError("Please enter the advertisement text.");
      return;
    }

    if (method === "screenshot" && !image) {
      setError("Please upload an advertisement screenshot.");
      return;
    }

    // Demo navigation only. Actual analysis requires a backend.
    navigate("/investigation/results");
  };

  return (
    <main className="investigate-page">
      <div className="investigate-container">
        <span className="investigate-eyebrow">UNLOOP INVESTIGATION</span>
        <h1>Start New Investigation</h1>
        <p className="investigate-description">
          Discover what is behind an advertisement. Choose how you want to
          submit the content for verification.
        </p>

        <div className="investigate-tabs">
          <button
            className={method === "link" ? "active" : ""}
            onClick={() => setMethod("link")}
            type="button"
          >
            <Link2 size={18} /> Link
          </button>

          <button
            className={method === "screenshot" ? "active" : ""}
            onClick={() => setMethod("screenshot")}
            type="button"
          >
            <ImagePlus size={18} /> Screenshot
          </button>

          <button
            className={method === "text" ? "active" : ""}
            onClick={() => setMethod("text")}
            type="button"
          >
            <FileText size={18} /> Text
          </button>
        </div>

        <form onSubmit={handleScan}>
          {method === "link" && (
            <div className="investigate-input-area">
              <label htmlFor="ad-url">Advertisement URL</label>
              <input
                id="ad-url"
                type="url"
                placeholder="https://example.com/advertisement"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
            </div>
          )}

          {method === "screenshot" && (
            <div className="investigate-upload-area">
              <UploadCloud size={38} />
              <h3>Upload Advertisement Screenshot</h3>
              <p>Choose an image from your device</p>
              <label htmlFor="ad-image" className="investigate-file-label">
                Browse Files
              </label>
              <input
                id="ad-image"
                type="file"
                accept="image/png,image/jpeg"
                onChange={(e) => setImage(e.target.files?.[0] || null)}
              />
              {image && <p className="investigate-file-name">{image.name}</p>}
              <small>Supported formats: JPG, JPEG, PNG</small>
            </div>
          )}

          {method === "text" && (
            <div className="investigate-input-area">
              <label htmlFor="ad-text">Advertisement Content</label>
              <textarea
                id="ad-text"
                rows="8"
                placeholder="Paste the advertisement text here..."
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
            </div>
          )}

          {error && <p className="investigate-error">{error}</p>}

          <div className="investigate-privacy">
            <LockKeyhole size={17} />
            <span>Your submitted content is private.</span>
          </div>

          <button type="submit" className="investigate-scan-button">
            Scan &amp; Investigate
          </button>
        </form>

        <p className="investigate-demo-note">
          Interface preview only · Analysis engine not connected
        </p>
      </div>
    </main>
  );
}
