"use client";

import { useState, useRef, useEffect } from "react";

interface InputTabsProps {
  onSubmit: (data: { text?: string; url?: string; image?: string }) => void;
  isLoading: boolean;
}

export default function InputTabs({ onSubmit, isLoading }: InputTabsProps) {
  const [inputVal, setInputVal] = useState("");
  const [imageText, setImageText] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [ocrLoading, setOcrLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
    }
  }, [inputVal]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImagePreview(null);
    setImageText("");

    const reader = new FileReader();
    reader.onload = (ev) => {
      setImagePreview(ev.target?.result as string);
    };
    reader.readAsDataURL(file);

    setOcrLoading(true);
    try {
      const Tesseract = await import("tesseract.js");
      const result = await Tesseract.recognize(file, "eng+hin", {});
      setImageText(result.data.text);
    } catch {
      setImageText("");
    }
    setOcrLoading(false);
  };

  const removeImage = () => {
    setImagePreview(null);
    setImageText("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = () => {
    const trimmedInput = inputVal.trim();
    const hasImage = !!imageText.trim();
    
    if (!trimmedInput && !hasImage) return;

    const isUrl = /^https?:\/\//i.test(trimmedInput);

    if (isUrl) {
      onSubmit({ url: trimmedInput });
    } else if (hasImage && !trimmedInput) {
      onSubmit({ image: imageText.trim() });
    } else if (hasImage && trimmedInput) {
      onSubmit({ text: `${trimmedInput}\n\n[Extracted from Image]: ${imageText.trim()}` });
    } else {
      onSubmit({ text: trimmedInput });
    }
  };

  const isSubmitDisabled =
    isLoading || ocrLoading || (!inputVal.trim() && !imageText.trim() && !imagePreview);

  return (
    <div className="unified-input-wrapper">
      <div className="unified-input-container">
        {imagePreview && (
          <div className="image-preview-area">
            <div className="image-preview-pill">
              <img src={imagePreview} alt="Attached preview" className="mini-image-preview" />
              <div className="image-preview-info">
                <span className="image-preview-name">Attached Image</span>
                {ocrLoading ? (
                  <span className="ocr-status-mini">
                    <span className="ocr-spinner-mini" /> Scanning text...
                  </span>
                ) : (
                  <span className="ocr-status-mini success">✓ Ready</span>
                )}
              </div>
              <button 
                className="remove-image-btn" 
                onClick={removeImage}
                disabled={isLoading || ocrLoading}
                title="Remove image"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        <div className="input-row">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            onChange={handleImageUpload}
            disabled={isLoading}
          />
          <button
            className="attach-button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading || ocrLoading}
            title="Attach a photo or screenshot"
          >
            <span className="attach-icon">📷</span>
          </button>

          <textarea
            ref={textareaRef}
            className="unified-textarea"
            placeholder="Paste a claim, a URL, or type here..."
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            disabled={isLoading}
            rows={1}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                if (!isSubmitDisabled) {
                  handleSubmit();
                }
              }
            }}
          />

          <button
            className="send-button"
            onClick={handleSubmit}
            disabled={isSubmitDisabled}
            title="Verify Claim"
          >
            {isLoading ? (
              <span className="submit-spinner-mini" />
            ) : (
              <span className="send-icon">🔍</span>
            )}
          </button>
        </div>
      </div>
      <p className="input-hint-unified">
        Press <strong>Enter</strong> to check, <strong>Shift+Enter</strong> for new line.
      </p>
    </div>
  );
}
