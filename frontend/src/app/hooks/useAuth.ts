// app/hooks/useAuth.ts
// Use this hook in any component to get the current logged-in user

export function useAuth() {
  const token   = localStorage.getItem('token');
  const userRaw = localStorage.getItem('user');

  if (!token || !userRaw) {
    return { user: null, token: null, isLoggedIn: false, role: null };
  }

  try {
    const user = JSON.parse(userRaw);
    const role = user.role_name || user.role;
    return { user, token, isLoggedIn: true, role };
  } catch {
    return { user: null, token: null, isLoggedIn: false, role: null };
  }
}

// Call this to log out from anywhere
export function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = '/login';
}