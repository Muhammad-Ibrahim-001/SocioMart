// frontend/src/app/utils/apiClient.ts
/// <reference types="vite/client" />
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const API_ORIGIN = API_BASE.replace('/api', '');

/**
 * Prepends the backend origin to an asset path (e.g., /uploads/...)
 * if it's not already an absolute URL.
 */
export function getAssetUrl(path: string | null | undefined): string {
  if (!path) return '';
  if (path.startsWith('http') || path.startsWith('data:')) return path;
  // Ensure the path starts with a slash
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_ORIGIN}${normalizedPath}`;
}

const BASE_URL = API_BASE;

interface ApiOptions extends RequestInit {
  params?: Record<string, string>;
}

export async function apiClient<T = any>(
  path: string, 
  options: ApiOptions = {}
): Promise<({ success: true; message?: string; status?: number } & T) | { success: false; message: string; status?: number; errors?: string[] }> {
  const token = localStorage.getItem('token');
  
  // 1. Build URL with query params
  const url = new URL(`${BASE_URL}${path}`);
  if (options.params) {
    Object.entries(options.params).forEach(([key, val]) => url.searchParams.append(key, val));
  }

  // 2. Prepare Headers
  const headers = new Headers(options.headers || {});
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  
  // Only set JSON content type if body is not FormData
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  // 3. Execute Request
  try {
    const response = await fetch(url.toString(), {
      ...options,
      headers,
      signal: options.signal, // Pass the AbortSignal
    });

    // 4. Handle 401 Unauthorized globally
    if (response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
      return { success: false, message: 'Session expired. Please login again.' };
    }

    const data = await response.json();
    
    if (!response.ok) {
      return { 
        success: false, 
        ...data,
        message: data.message || `Error: ${response.status} ${response.statusText}`,
        status: response.status 
      };
    }

    return { success: true, ...data };
  } catch (error) {
    console.error('[apiClient Error]:', error);
    return { 
      success: false, 
      message: 'Network error or server unreachable. Please check your connection.' 
    };
  }
}
