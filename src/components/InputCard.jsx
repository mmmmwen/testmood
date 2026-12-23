import { useRef, useState } from 'react';
import { analyzeMood } from '../mood.js';
import site from '../site.js';
import ExamplePicker from './ExamplePicker.jsx';

const { input, actions, examples } = site.home;

export default function InputCard({ onResult }) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const textareaRef = useRef(null);

  function analyze(currentText) {
    const raw = currentText.trim();
    if (!raw) {
      setError(input.emptyError);
      onResult(null);
      textareaRef.current?.focus();
      return;
    }
    setError('');
    onResult(analyzeMood(raw));
  }

  function handleInputChange(event) {
    setText(event.target.value);
    if (error) {
      setError('');
    }
  }

  function handleKeyDown(event) {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      analyze(text);
    }
  }

  function handleClear() {
    setText('');
    setError('');
    onResult(null);
    textareaRef.current?.focus();
  }

  function handleExample(example) {
    setText(example.text);
    setError('');
    onResult(analyzeMood(example.text));
  }

  return (
    <>
      <div className="field">
        <label htmlFor="mood-input">{input.label}</label>
        <textarea
          id="mood-input"
          ref={textareaRef}
          rows={6}
          maxLength={input.maxLength}
          value={text}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder={input.placeholder}
          aria-describedby="mood-count"
        />
        <div className="field-meta">
          {error && (
            <span id="mood-error" className="error" role="alert">
              {error}
            </span>
          )}
          <span id="mood-count" className="count">
            {text.length} / {input.maxLength}
          </span>
        </div>
      </div>

      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={() => analyze(text)}>
          {actions.analyze}
        </button>
        <button type="button" className="btn btn-ghost" onClick={handleClear}>
          {actions.clear}
        </button>
      </div>

      <ExamplePicker
        examples={examples}
        label={input.examplesLabel}
        ariaLabel={input.examplesAriaLabel}
        onPick={handleExample}
      />
    </>
  );
}
