const rawUrl = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';

// Automatically strip trailing slash to avoid double-slash (//) URL errors
export const API_BASE_URL = rawUrl.endsWith('/') ? rawUrl.slice(0, -1) : rawUrl;
