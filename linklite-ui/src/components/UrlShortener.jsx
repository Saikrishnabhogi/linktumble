
import { useState, useRef, useCallback } from 'react';
import { urlService } from '../services/urlService';

// Extract meaningful API error messages
const apiErrorMessage = (err) => {
  return (
    err.response?.data?.message ||
    err.response?.data?.detail ||
    err.response?.data?.error ||
    err.message ||
    'Something went wrong. Please try again.'
  );
};

export default function UrlShortener({ onShortenSuccess }) {

  const [originalUrl, setOriginalUrl] = useState('');
  const [customCode, setCustomCode] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [copiedTarget, setCopiedTarget] = useState(null);

  const inputRef = useRef(null);

  const clearMessages = useCallback(() => {
    setError(null);
    setResult(null);
    setCopiedTarget(null);
  }, []);

  const handleInputChange = (e) => {
    setOriginalUrl(e.target.value);

    if (error || result) {
      clearMessages();
    }
  };

  const handleCustomCodeChange = (e) => {
    setCustomCode(e.target.value);

    if (error || result) {
      clearMessages();
    }
  };

  const isValidUrl = (value) => {
    try {
      const parsedUrl = new URL(value);
      return ['http:', 'https:'].includes(parsedUrl.protocol);
    } catch {
      return false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError(null);
    setResult(null);

    const value = originalUrl.trim();
    const code = customCode.trim();

    // Validate original URL
    if (!value) {
      setError('Please enter a URL to shorten.');
      return;
    }

    if (!isValidUrl(value)) {
      setError('Please enter a valid URL (e.g. https://example.com).');
      return;
    }

    // Validate custom code if provided
    if (code && !/^[a-zA-Z0-9_-]{3,20}$/.test(code)) {
      setError(
        'Custom code must be 3-20 characters and contain only letters, numbers, hyphens or underscores.'
      );
      return;
    }

    setLoading(true);

    try {
      const response = await urlService.shortenUrl(value, code);

      setResult(response.data);
      onShortenSuccess?.();

    } catch (err) {
      setError(apiErrorMessage(err));

    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (text, target) => {
    try {
      await navigator.clipboard.writeText(text);

      setCopiedTarget(target);
      setTimeout(() => setCopiedTarget(null), 2000);

    } catch {
      if (inputRef.current) {
        inputRef.current.value = text;
        inputRef.current.focus();
        inputRef.current.select();
      }

      setCopiedTarget(target);
      setTimeout(() => setCopiedTarget(null), 2000);
    }
  };

  const handleDownloadQr = () => {
    if (!result?.qrCode) return;

    const link = document.createElement('a');

    link.href = result.qrCode;
    link.download = `linktumble-${result.shortCode}-qr.png`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <section className="url-shortener card">

      <div className="shortener-body">

        <h1 className="hero-title">
          Shorten. Share. Track.
        </h1>

        <p className="hero-subtitle">
          Turn long links into short, shareable URLs in seconds.
        </p>

        <form onSubmit={handleSubmit} className="shortener-form">

          {/* Original URL input */}
          <div className="field">

            <label htmlFor="long-url">
              Long URL
            </label>

            <input
              id="long-url"
              ref={inputRef}
              type="text"
              placeholder="https://example.com/some/very/long/url"
              value={originalUrl}
              onChange={handleInputChange}
              disabled={loading}
              autoComplete="off"
            />

          </div>

          {/* Custom short code input */}
          <div className="field">

            <label htmlFor="custom-code">
              Custom Short Code
              <span className="optional-label"> (Optional)</span>
            </label>

            <input
              id="custom-code"
              type="text"
              placeholder="e.g. my-products"
              value={customCode}
              onChange={handleCustomCodeChange}
              disabled={loading}
              maxLength={20}
              autoComplete="off"
            />

            <small className="field-hint">
              3-20 characters. Letters, numbers, hyphens and underscores only.
              Leave empty to generate a random code.
            </small>

            {customCode.trim() && (
              <small className="custom-url-preview">
                Your link will be:
                {' '}
                {`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'}/${customCode.trim().toLowerCase()}`}
              </small>
            )}

          </div>

          {/* Error message */}
          {error && (
            <div className="msg msg-error" role="alert">
              {error}
            </div>
          )}

          {/* Submit button */}
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >

            {loading ? (
              <>
                <span
                  className="spinner"
                  style={{ width: 20, height: 20 }}
                ></span>

                Shortening…
              </>
            ) : (
              'Shorten Link'
            )}

          </button>

        </form>

        {/* Success result */}
        {result && (
          <div
            className="result-card msg-success"
            role="status"
            aria-live="polite"
          >

            <p className="result-label">
              Your short URL
            </p>

            <div className="result-url">

              <a
                href={result.shortUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {result.shortUrl}
              </a>

              <button
                type="button"
                className={`btn-copy ${
                  copiedTarget === 'result' ? 'copied' : ''
                }`}
                onClick={() =>
                  handleCopy(result.shortUrl, 'result')
                }
                title="Copy short URL"
              >
                {copiedTarget === 'result' ? 'Copied!' : 'Copy'}
              </button>

            </div>

            {/* QR code */}
            {result.qrCode && (
              <div className="qr-code-section">

                <p className="result-label">
                  Scan to visit your short URL
                </p>

                <img
                  src={result.qrCode}
                  alt="QR code for your shortened URL"
                  className="qr-code-image"
                  width="200"
                  height="200"
                />

                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleDownloadQr}
                >
                  Download QR Code
                </button>

              </div>
            )}

          </div>
        )}

      </div>

    </section>
  );
}
