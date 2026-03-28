const fs = require('fs');
const path = require('path');

const cssPath = path.join(__dirname, 'src', 'app', 'globals.css');
let css = fs.readFileSync(cssPath, 'utf8');

const startTag = '/* ===== Input Tabs ===== */';
const endTag = '/* ===== Loading Spinner ===== */';

const startIndex = css.indexOf(startTag);
const endIndex = css.indexOf(endTag);

if (startIndex === -1 || endIndex === -1) {
  console.error("Could not find start or end tags!");
  process.exit(1);
}

const newCss = `/* ===== Unified Input Bar ===== */
.unified-input-wrapper {
  margin-bottom: 2rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.unified-input-container {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  transition: border-color var(--transition);
}

.unified-input-container:focus-within {
  border-color: var(--border-focus);
}

.image-preview-area {
  padding: 0 0.5rem;
}

.image-preview-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  background: var(--bg-input);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 0.5rem;
  position: relative;
}

.mini-image-preview {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-xs);
  object-fit: cover;
}

.image-preview-info {
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.image-preview-name {
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--text-primary);
}

.ocr-status-mini {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.7rem;
  color: var(--text-muted);
}

.ocr-status-mini.success {
  color: #10b981;
}

.ocr-spinner-mini {
  width: 10px;
  height: 10px;
  border: 1.5px solid rgba(156, 163, 175, 0.3);
  border-top-color: var(--text-muted);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.remove-image-btn {
  background: transparent;
  border: none;
  color: var(--text-muted);
  font-size: 1rem;
  cursor: pointer;
  padding: 0.25rem;
  margin-left: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color var(--transition);
}

.remove-image-btn:hover {
  color: #ef4444;
}

.input-row {
  display: flex;
  align-items: flex-end;
  gap: 0.5rem;
}

.attach-button {
  background: transparent;
  border: none;
  color: var(--text-muted);
  padding: 0.5rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--transition);
  border-radius: var(--radius-xs);
}

.attach-button:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.05);
  color: var(--text-primary);
}

.attach-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.attach-icon {
  font-size: 1.25rem;
}

.unified-textarea {
  flex: 1;
  background: transparent;
  border: none;
  color: var(--text-primary);
  font-size: 0.95rem;
  font-family: var(--font-inter);
  resize: none;
  outline: none;
  padding: 0.6rem 0;
  max-height: 200px;
  line-height: 1.5;
}

.unified-textarea::placeholder {
  color: var(--text-muted);
}

.send-button {
  background: linear-gradient(135deg, #6366f1, #7c3aed);
  border: none;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all var(--transition);
  flex-shrink: 0;
}

.send-button:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.4);
}

.send-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  background: var(--bg-input);
  color: var(--text-muted);
}

.submit-spinner-mini {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.send-icon {
  font-size: 0.95rem;
}

.input-hint-unified {
  font-size: 0.75rem;
  color: var(--text-muted);
  text-align: center;
}

.input-hint-unified strong {
  font-weight: 600;
  color: var(--text-secondary);
}

`;

const replacedCss = css.substring(0, startIndex) + newCss + css.substring(endIndex);
fs.writeFileSync(cssPath, replacedCss, 'utf8');
console.log("CSS replaced successfully.");
