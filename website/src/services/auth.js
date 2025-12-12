// Authentication service for OAuth 2.0 with social login providers
import axios from 'axios';

class AuthService {
  constructor() {
    this.accessToken = null;
    this.refreshToken = null;
    this.expiresAt = null;
    this.user = null;
  }

  // Initialize auth service, check for existing tokens
  init() {
    const storedAuth = this.getStoredAuth();
    if (storedAuth) {
      this.accessToken = storedAuth.accessToken;
      this.refreshToken = storedAuth.refreshToken;
      this.expiresAt = new Date(storedAuth.expiresAt);
      this.user = storedAuth.user;

      // Check if token needs refresh
      if (this.isTokenExpired()) {
        return this.refreshTokenFlow();
      }
    }
    return Promise.resolve(!!this.accessToken);
  }

  // Check if current access token is expired
  isTokenExpired() {
    if (!this.expiresAt) return true;
    return new Date() >= new Date(this.expiresAt);
  }

  // Get stored auth from localStorage
  getStoredAuth() {
    try {
      const stored = localStorage.getItem('textbookGenAuth');
      if (stored) {
        const parsed = JSON.parse(stored);
        return {
          ...parsed,
          expiresAt: new Date(parsed.expiresAt)
        };
      }
    } catch (error) {
      console.error('Error parsing stored auth:', error);
    }
    return null;
  }

  // Store auth in localStorage
  storeAuth(accessToken, refreshToken, expiresAt, user) {
    const authData = {
      accessToken,
      refreshToken,
      expiresAt: expiresAt.toISOString(),
      user
    };
    localStorage.setItem('textbookGenAuth', JSON.stringify(authData));
  }

  // Clear stored auth
  clearStoredAuth() {
    localStorage.removeItem('textbookGenAuth');
  }

  // Start OAuth login flow
  login() {
    // Build OAuth authorization URL
    const clientId = process.env.REACT_APP_OAUTH_CLIENT_ID;
    const redirectUri = process.env.REACT_APP_OAUTH_REDIRECT_URI || `${window.location.origin}/auth/callback`;
    const authority = process.env.REACT_APP_OAUTH_AUTHORITY;

    if (!clientId) {
      throw new Error('OAuth client ID not configured');
    }

    // For demo purposes, we'll simulate the OAuth flow
    // In a real implementation, this would redirect to the OAuth provider
    const authUrl = `${authority}/oauth/authorize?` +
      `client_id=${clientId}&` +
      `redirect_uri=${encodeURIComponent(redirectUri)}&` +
      `response_type=code&` +
      `scope=openid profile email`;

    // For now, simulate a successful login
    window.location.href = '/textbook-generator'; // Redirect to main app
  }

  // Handle OAuth callback and exchange code for tokens
  async handleAuthCallback(code, state) {
    try {
      // In a real implementation, this would exchange the auth code for tokens
      // For demo purposes, we'll simulate successful authentication
      const mockUser = {
        id: 'mock-user-123',
        email: 'user@example.com',
        name: 'Demo User'
      };

      // Generate mock tokens with 30-minute expiry
      const now = new Date();
      const expiresAt = new Date(now.getTime() + 30 * 60 * 1000); // 30 minutes

      this.accessToken = 'mock-access-token';
      this.refreshToken = 'mock-refresh-token';
      this.expiresAt = expiresAt;
      this.user = mockUser;

      this.storeAuth(this.accessToken, this.refreshToken, expiresAt, mockUser);

      return { user: mockUser, success: true };
    } catch (error) {
      console.error('Error handling auth callback:', error);
      throw error;
    }
  }

  // Refresh access token using refresh token
  async refreshTokenFlow() {
    if (!this.refreshToken) {
      throw new Error('No refresh token available');
    }

    try {
      // In a real implementation, this would call the refresh token endpoint
      // For demo purposes, we'll generate new mock tokens
      const now = new Date();
      const newExpiresAt = new Date(now.getTime() + 30 * 60 * 1000); // 30 minutes

      this.accessToken = 'mock-access-token-refreshed';
      this.expiresAt = newExpiresAt;

      // Update stored auth with new token
      this.storeAuth(this.accessToken, this.refreshToken, newExpiresAt, this.user);

      return true;
    } catch (error) {
      console.error('Error refreshing token:', error);
      this.logout();
      throw error;
    }
  }

  // Logout and clear auth state
  logout() {
    this.accessToken = null;
    this.refreshToken = null;
    this.expiresAt = null;
    this.user = null;
    this.clearStoredAuth();
  }

  // Check if user is authenticated
  isAuthenticated() {
    if (!this.accessToken) return false;
    return !this.isTokenExpired();
  }

  // Get access token, refreshing if needed
  async getAccessToken() {
    if (!this.isAuthenticated()) {
      throw new Error('User not authenticated');
    }

    if (this.isTokenExpired()) {
      await this.refreshTokenFlow();
    }

    return this.accessToken;
  }

  // Get current user
  getUser() {
    if (!this.isAuthenticated()) {
      return null;
    }
    return this.user;
  }

  // Set current user
  setUser(user) {
    this.user = user;
  }

  // Add auth headers to axios requests
  async setupAxiosInterceptors() {
    // Request interceptor to add auth headers
    axios.interceptors.request.use(
      async (config) => {
        if (this.isAuthenticated()) {
          const token = await this.getAccessToken();
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor to handle token expiration
    axios.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          // Try to refresh token and retry request
          try {
            await this.refreshTokenFlow();
            // Retry the original request
            const token = await this.getAccessToken();
            error.config.headers.Authorization = `Bearer ${token}`;
            return axios(error.config);
          } catch (refreshError) {
            // If refresh fails, logout user
            this.logout();
            window.location.href = '/'; // Redirect to login
          }
        }
        return Promise.reject(error);
      }
    );
  }
}

// Create singleton instance
const authService = new AuthService();

export default authService;