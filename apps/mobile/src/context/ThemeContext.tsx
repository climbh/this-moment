import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  ReactNode,
  useCallback,
} from 'react';
import { useAuth } from './AuthContext';
import { useAuthenticatedFetch } from '../hooks/useAuthenticatedFetch';

interface Theme {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  date?: string;
}

interface ThemeContextType {
  todayTheme: Theme | null;
  loading: boolean;
  hasUpdate: boolean;
  refreshTodayTheme: () => Promise<void>;
  checkForUpdate: () => Promise<void>;
  applyUpdate: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [todayTheme, setTodayTheme] = useState<Theme | null>(null);
  const [nextTheme, setNextTheme] = useState<Theme | null>(null);
  const [loading, setLoading] = useState(false);
  const [hasUpdate, setHasUpdate] = useState(false);
  const { userToken: token } = useAuth();
  const authFetch = useAuthenticatedFetch();

  const fetchThemeData = useCallback(async () => {
    if (!token) return null;
    try {
      const response = await authFetch('/theme/today');

      if (!response.ok) {
        if (response.status === 401) return null;
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const text = await response.text();
      if (!text) return null;
      return JSON.parse(text);
    } catch (error) {
      console.error('Failed to fetch theme:', error);
      return null;
    }
     
  }, [token, authFetch]);

  const refreshTodayTheme = useCallback(async () => {
    setLoading(true);
    const data = await fetchThemeData();
    if (data && data.id) {
      setTodayTheme({
        id: data.id,
        title: data.title,
        subtitle: data.subtitle,
        description: data.description,
        date: data.date,
      });
      setHasUpdate(false);
      setNextTheme(null);
    } else {
      setTodayTheme(null);
    }
    setLoading(false);
  }, [fetchThemeData]);

  const checkForUpdate = useCallback(async () => {
    // 如果已经在更新状态，或者正在加载，跳过检查
    if (loading) return;

    // 静默检查
    const data = await fetchThemeData();
    if (data && data.id) {
      // 如果当前没有主题，或者新主题 ID 与当前不同
      if (!todayTheme || data.id !== todayTheme.id) {
        // 防止重复设置
        setNextTheme(prev => {
          if (prev?.id === data.id) return prev;
          return {
            id: data.id,
            title: data.title,
            subtitle: data.subtitle,
            description: data.description,
            date: data.date,
          };
        });
        setHasUpdate(true);
      } else {
        // 如果 ID 一致，确保 hasUpdate 为 false
        setHasUpdate(false);
        setNextTheme(null);
      }
    }
  }, [fetchThemeData, todayTheme, loading]);

  const applyUpdate = useCallback(() => {
    if (nextTheme) {
      setTodayTheme(nextTheme);
      setHasUpdate(false);
      setNextTheme(null);
    }
  }, [nextTheme]);

  useEffect(() => {
    refreshTodayTheme();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  return (
    <ThemeContext.Provider value={{ 
      todayTheme, 
      loading, 
      hasUpdate,
      refreshTodayTheme, 
      checkForUpdate,
      applyUpdate 
    }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
