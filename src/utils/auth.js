// Authentication utility functions - Secure Implementation

// In-memory access token (cleared on page refresh)
let inMemoryToken = null;
let tokenRefreshTimer = null;

// Get the current JWT access token from memory
export const getAccessToken = () => {
    return inMemoryToken;
};

// Set the access token in memory and schedule refresh
export const setAccessToken = (token) => {
    inMemoryToken = token;
    
    // Clear existing refresh timer
    if (tokenRefreshTimer) {
        clearTimeout(tokenRefreshTimer);
    }
    
    // Schedule token refresh 5 minutes before expiration (45 min - 5 min = 40 min)
    if (token) {
        tokenRefreshTimer = setTimeout(() => {
            refreshTokenProactively();
        }, 40 * 60 * 1000); // 40 minutes
    }
};

// Proactively refresh token before expiration
const refreshTokenProactively = async () => {
    try {
        console.log('Proactively refreshing access token...');
        await refreshAccessToken();
        console.log('Access token refreshed successfully');
    } catch (error) {
        console.error('Proactive token refresh failed:', error);
        await logout();
        window.location.href = '/';
    }
};

// Clear the in-memory access token
export const clearAccessToken = () => {
    inMemoryToken = null;
    
    // Clear refresh timer
    if (tokenRefreshTimer) {
        clearTimeout(tokenRefreshTimer);
        tokenRefreshTimer = null;
    }
};

// Get refresh token from secure cookie
export const getRefreshToken = () => {
    // Try to get from cookie first, then fallback to localStorage for migration
    const getCookie = (name) => {
        const value = `; ${document.cookie}`;
        const parts = value.split(`; ${name}=`);
        if (parts.length === 2) return parts.pop().split(';').shift();
        return null;
    };
    
    return getCookie('refreshToken') || localStorage.getItem('refreshToken');
};

// Check if user is authenticated
export const isAuthenticated = () => {
    return !!inMemoryToken;
};

// Get authorization headers for API requests
export const getAuthHeaders = () => {
    const headers = {
        'Content-Type': 'application/json'
    };
    
    if (inMemoryToken) {
        headers['Authorization'] = `Bearer ${inMemoryToken}`;
    }
    
    return headers;
};

// Refresh the access token using refresh token
export const refreshAccessToken = async () => {
    const refreshToken = getRefreshToken();
    
    if (!refreshToken) {
        throw new Error('No refresh token available');
    }
    
    try {
        const response = await fetch('http://localhost:8080/api/auth/refresh', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include', // Important for cookies
            body: JSON.stringify({
                refreshToken: refreshToken
            })
        });
        
        if (!response.ok) {
            throw new Error('Failed to refresh token');
        }
        
        const data = await response.json();
        
        if (data.success) {
            setAccessToken(data.accessToken);
            // Set new refresh token as secure cookie
            if (data.refreshToken) {
                const isSecure = window.location.protocol === 'https:';
                document.cookie = `refreshToken=${data.refreshToken}; Path=/; HttpOnly; SameSite=Strict; Max-Age=604800${isSecure ? '; Secure' : ''}`; // 7 days
            }
            return data.accessToken;
        } else {
            throw new Error(data.message || 'Token refresh failed');
        }
    } catch (error) {
        clearAccessToken();
        throw error;
    }
};

// Logout user and clear tokens
export const logout = async () => {
    try {
        const token = inMemoryToken;
        
        if (token) {
            
            // Call backend logout API
            const response = await fetch('http://localhost:8080/api/auth/logout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    token: token
                })
            });
            
            if (!response.ok) {
                const errorText = await response.text();
                // Continue with cleanup even if API fails
            } else {
                const data = await response.json();
            }
        } else {
            console.log('No token available for logout');
        }
    } catch (error) {
        console.error('Logout API error:', error);
    } finally {
        // Clear in-memory token
        clearAccessToken();
        
        // Clear refresh token cookie
        document.cookie = 'refreshToken=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0';
        
        // Clear localStorage fallbacks
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('userEmail');
        localStorage.removeItem('userRole');
        localStorage.removeItem('userName');
        localStorage.removeItem('firstName');
        localStorage.removeItem('lastName');
        localStorage.removeItem('customerDashboardAccess');
        
        // Clear old token keys for migration
        localStorage.removeItem('token');
        localStorage.removeItem('accessToken');
    }
};

// Make authenticated API requests with automatic token refresh
export const makeAuthenticatedRequest = async (url, options = {}) => {
    const makeRequest = async (token) => {
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };
        
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        
        return fetch(url, {
            ...options,
            credentials: 'include', // Important for cookies
            headers
        });
    };
    
    try {
        const token = getAccessToken();
        const response = await makeRequest(token);
        
        // If token is expired (401), try to refresh and retry
        if (response.status === 401) {
            try {
                const newToken = await refreshAccessToken();
                const retryResponse = await makeRequest(newToken);
                
                if (!retryResponse.ok) {
                    throw new Error('Request failed after token refresh');
                }
                
                return retryResponse;
            } catch (refreshError) {
                await logout();
                window.location.href = '/';
                throw new Error('Session expired. Please login again.');
            }
        }
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            const errorMessage = errorData.message || errorData.error || response.statusText || 'Request failed';
            throw new Error(errorMessage);
        }
        
        return response;
    } catch (error) {
        throw error;
    }
};
