
import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const urlService = {
  // Shorten URL using random or custom code
  shortenUrl: (originalUrl, customCode = '') =>
    api.post('/api/urls/shorten', {
      originalUrl,
      customCode: customCode.trim() || null,
    }),

  // Get all shortened URLs
  getAllUrls: () =>
    api.get('/api/urls'),

  // Generate QR code for an existing short URL
  getQrCode: (shortCode) =>
    api.get(`/api/urls/${encodeURIComponent(shortCode)}/qr`),
};

export default urlService;
