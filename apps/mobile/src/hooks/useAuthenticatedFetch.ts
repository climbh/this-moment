import { useCallback } from 'react';
import { Alert } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../config/api';

export const useAuthenticatedFetch = () => {
  const { userToken, logout } = useAuth();

  const authFetch = useCallback(async (endpoint: string, options: RequestInit = {}) => {
    const headers = {
      'Content-Type': 'application/json',
      ...(userToken ? { Authorization: `Bearer ${userToken}` } : {}),
      ...options.headers,
    };

    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers,
      });

      if (response.status === 401) {
        Alert.alert('登录已过期', '请重新登录', [
          {
            text: '确定',
            onPress: async () => {
              await logout();
            },
          },
        ]);
        // Returning response so calling code can handle other logic if needed,
        // but typically 401 means stop.
        return response;
      }

      return response;
    } catch (error) {
      throw error;
    }
  }, [userToken, logout]);

  return authFetch;
};
