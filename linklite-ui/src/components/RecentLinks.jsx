
import { useState, useEffect, useCallback } from 'react';
import { urlService } from '../services/urlService';

export default function RecentLinks({ refresh = 0 }) {
  const [urls, setUrls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copiedCode, setCopiedCode] = useState(null);

  const [qrCodes, setQrCodes] = useState({});
  const [qrLoadingCode, setQrLoadingCode] = useState(null);
  const [qrError, setQrError] = useState(null);

  // Fetch URLs and sort newest first
  const fetchUrls = useCallback(async (showLoading = false) => {
    if (showLoading) {
      setLoading(true);
    }

    setError(null);

    try {
      const response = await urlService.getAllUrls();

      const sortedUrls = (response.data ?? []).sort(
        (a, b) =>
          new Date(b.createdAt) - new Date(a.createdAt)
      );

      setUrls(sortedUrls);
    } catch (err) {
      setError(
        'Failed to load links. Please make sure the backend is running at http://localhost:8080.'
      );
    } finally {
      if (showLoading) {
        setLoading(false);
      }
    }
  }, []);

  // Initial fetch and automatic refresh
  useEffect(() => {
    fetchUrls(true);

    const intervalId = setInterval(() => {
      fetchUrls();
    }, 3000);

    return () => clearInterval(intervalId);
  }, [fetchUrls, refresh]);

  // Copy short URL
  const handleCopy = async (shortUrl, shortCode) => {
    try {
      await navigator.clipboard.writeText(shortUrl);

      setCopiedCode(shortCode);

      setTimeout(() => {
        setCopiedCode(null);
      }, 2000);
    } catch {
      setError('Unable to copy URL. Please copy it manually.');
    }
  };

  // Show or hide QR code
  const handleShowQr = async (shortCode) => {
    if (qrCodes[shortCode]) {
      setQrCodes((previous) => {
        const updated = { ...previous };
        delete updated[shortCode];
        return updated;
      });

      setQrError(null);
      return;
    }

    setQrLoadingCode(shortCode);
    setQrError(null);

    try {
      const response = await urlService.getQrCode(shortCode);

      setQrCodes((previous) => ({
        ...previous,
        [shortCode]: response.data,
      }));
    } catch (err) {
      setQrError(
        `Failed to generate QR code for ${shortCode}. Please try again.`
      );
    } finally {
      setQrLoadingCode(null);
    }
  };

  // Download QR code
  const handleDownloadQr = (qrCode, shortCode) => {
    const link = document.createElement('a');

    link.href = qrCode;
    link.download = `linktumble-${shortCode}-qr.png`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Format date
  const formatDate = (value) => {
    if (!value) return '–';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return '–';

    return date.toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  };

  // Truncate long URLs
  const truncate = (value, max = 90) => {
    if (!value) return '';

    return value.length > max
      ? `${value.slice(0, max)}…`
      : value;
  };

  // Loading state
  if (loading) {
    return (
      <section className="recent-links card">
        <div className="links-list">
          <h2 className="section-title">Recent Links</h2>

          <div className="loading-state">
            <span
              className="spinner"
              style={{ width: 28, height: 28 }}
            ></span>

            <span>Loading links…</span>
          </div>
        </div>
      </section>
    );
  }

  // Error state
  if (error && urls.length === 0) {
    return (
      <section className="recent-links card">
        <div className="links-list">
          <h2 className="section-title">Recent Links</h2>

          <div className="msg msg-error" role="alert">
            {error}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="recent-links card">
      <div className="links-list">
        <h2 className="section-title">Recent Links</h2>

        {error && (
          <div className="msg msg-error" role="alert">
            {error}
          </div>
        )}

        {qrError && (
          <div className="msg msg-error" role="alert">
            {qrError}
          </div>
        )}

        {urls.length === 0 ? (
          <div className="empty-state">
            <p className="empty-title">No links yet</p>

            <p className="empty-desc">
              Shorten your first URL and it will appear here
              with its click count and creation date.
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="links-table">
              <thead>
                <tr>
                  <th className="cell-left">Original URL</th>
                  <th className="cell-left">Short URL</th>
                  <th className="cell-num">Clicks</th>
                  <th className="cell-left">Created</th>
                  <th className="cell-copy">Copy</th>
                  <th className="cell-act">Actions</th>
                </tr>
              </thead>

              <tbody>
                {urls.map((url) => (
                  <tr key={url.id}>
                    {/* Original URL */}
                    <td className="cell-left">
                      <span
                        className="url-cell"
                        title={url.originalUrl}
                      >
                        {truncate(url.originalUrl, 100)}
                      </span>
                    </td>

                    {/* Short URL */}
                    <td className="cell-left">
                      <a
                        href={url.shortUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="short-link"
                        title={url.shortUrl}
                      >
                        {url.shortUrl}
                      </a>
                    </td>

                    {/* Click count */}
                    <td className="cell-num">
                      {url.clickCount ?? 0}
                    </td>

                    {/* Created date */}
                    <td className="cell-left">
                      {formatDate(url.createdAt)}
                    </td>

                    {/* Separate Copy button */}
                    <td className="cell-copy">
                      <button
                        type="button"
                        className={`btn-copy ${
                          copiedCode === url.shortCode
                            ? 'copied'
                            : ''
                        }`}
                        onClick={() =>
                          handleCopy(
                            url.shortUrl,
                            url.shortCode
                          )
                        }
                      >
                        {copiedCode === url.shortCode
                          ? 'Copied!'
                          : 'Copy'}
                      </button>
                    </td>

                    {/* QR Code actions */}
                    <td className="cell-act">
                      <button
                        type="button"
                        className="btn-qr"
                        onClick={() =>
                          handleShowQr(url.shortCode)
                        }
                        disabled={
                          qrLoadingCode === url.shortCode
                        }
                      >
                        {qrLoadingCode === url.shortCode
                          ? 'Loading...'
                          : qrCodes[url.shortCode]
                            ? 'Hide QR'
                            : 'QR Code'}
                      </button>

                      {qrCodes[url.shortCode] && (
                        <div className="recent-qr-section">
                          <img
                            src={qrCodes[url.shortCode]}
                            alt={`QR code for ${url.shortCode}`}
                            className="recent-qr-image"
                          />

                          <button
                            type="button"
                            className="btn-download-qr"
                            onClick={() =>
                              handleDownloadQr(
                                qrCodes[url.shortCode],
                                url.shortCode
                              )
                            }
                          >
                            Download PNG
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
