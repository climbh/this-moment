import React, { useState, useCallback, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  TextInput, 
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context'
import { useNavigation, useScrollToTop, useIsFocused } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { ArrowLeft, Search, Calendar, ChevronRight } from 'lucide-react-native';
import { API_URL } from '../config/api';
import { useAuth } from '../context/AuthContext';
import { useDoubleTap } from '../hooks/useDoubleTap';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'PastThemes'>;

interface ThemeItem {
  id: string;
  date: string;
  year: string;
  title: string;
  description: string;
  count: number; // 参与人数或帖子数
}

export const PastThemesScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const { userToken } = useAuth();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [themes, setThemes] = useState<ThemeItem[]>([]);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const flatListRef = useRef<FlatList>(null);
  const isFocused = useIsFocused();
  useScrollToTop(flatListRef);

  const handleHeaderDoubleTap = useDoubleTap(() => {
    flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
  });

  const fetchThemes = useCallback(async (pageToFetch: number, search: string = '') => {
    if (!userToken) return;
    try {
        const url = `${API_URL}/theme?page=${pageToFetch}&limit=10${search ? `&search=${encodeURIComponent(search)}` : ''}`;
        const res = await fetch(url, { headers: { Authorization: `Bearer ${userToken}` } });
        const data = await res.json();
        
        const newThemes = data.items.map((item: any) => {
            const dateObj = new Date(item.date);
            const month = dateObj.getMonth() + 1;
            const day = dateObj.getDate();
            return {
                id: item.id,
                date: `${month}月${day}日`,
                year: dateObj.getFullYear().toString(),
                title: item.title,
                description: item.description || '',
                count: item._count?.posts || 0
            };
        });

        if (pageToFetch === 1) {
            setThemes(newThemes);
        } else {
            setThemes(prev => [...prev, ...newThemes]);
        }
        
        setHasMore(pageToFetch < data.meta.totalPages);
        setPage(pageToFetch);
    } catch (e) {
        console.error(e);
    } finally {
        setLoadingMore(false);
        setIsLoading(false);
    }
  }, [userToken]);

  useEffect(() => {
      const timer = setTimeout(() => {
          fetchThemes(1, searchQuery);
      }, 500);
      return () => clearTimeout(timer);
  }, [searchQuery, fetchThemes]);

  const handleSearch = (text: string) => {
    setSearchQuery(text);
  };

  const handleLoadMore = () => {
    if (loadingMore || !hasMore || isLoading) return;
    setLoadingMore(true);
    fetchThemes(page + 1, searchQuery);
  };

  const renderFooter = () => {
    if (loadingMore) {
      return (
        <View style={{ paddingVertical: 20, alignItems: 'center' }}>
          <ActivityIndicator size="small" color="#9CA3AF" />
          <Text style={{ color: '#9CA3AF', fontSize: 12, marginTop: 8 }}>
            加载更多...
          </Text>
        </View>
      );
    }
    if (!hasMore && themes.length > 0) {
      return (
        <View style={{ paddingVertical: 20, alignItems: 'center' }}>
          <Text style={{ color: '#D1D5DB', fontSize: 12 }}>- 到底啦 -</Text>
        </View>
      );
    }
    return <View style={{ height: 20 }} />;
  };

  const handleThemePress = useCallback((theme: ThemeItem) => {
    // 跳转到 Main -> Feed 并传参
    navigation.navigate('Main', { 
      screen: 'Feed', 
      params: { 
        themeId: theme.id,
        themeTitle: theme.title,
        themeDesc: theme.description
      } 
    });
  }, [navigation]);

  const renderItem = useCallback(({ item }: { item: ThemeItem }) => (
    <TouchableOpacity 
      style={styles.itemContainer} 
      onPress={() => handleThemePress(item)}
      activeOpacity={0.7}
    >
      <View style={styles.dateContainer}>
        <Text style={styles.dateText}>{item.date}</Text>
        <Text style={styles.yearText}>{item.year}</Text>
      </View>
      
      <View style={styles.contentContainer}>
        <Text style={styles.titleText}>{item.title}</Text>
        <Text style={styles.descText} numberOfLines={1}>{item.description}</Text>
        <View style={styles.metaContainer}>
          <Calendar size={12} color="#9CA3AF" style={{ marginRight: 4 }} />
          <Text style={styles.countText}>{item.count} 条记录</Text>
        </View>
      </View>

      <ChevronRight color="#D1D5DB" size={20} />
    </TouchableOpacity>
  ), [handleThemePress]);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconButton}>
          <ArrowLeft color="#1F2937" size={24} />
        </TouchableOpacity>
        <TouchableOpacity activeOpacity={1} onPress={handleHeaderDoubleTap}>
          <Text style={styles.headerTitle}>往期回顾</Text>
        </TouchableOpacity>
        <View style={{ width: 40 }} />
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Search color="#9CA3AF" size={20} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="搜索往期主题..."
            placeholderTextColor="#9CA3AF"
            value={searchQuery}
            onChangeText={handleSearch}
            returnKeyType="search"
          />
        </View>
      </View>

      {/* List */}
      <FlatList
        ref={flatListRef}
        data={themes}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        scrollsToTop={isFocused}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.2}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>没有找到相关主题</Text>
          </View>
        }
        initialNumToRender={8}
        maxToRenderPerBatch={10}
        windowSize={10}
        removeClippedSubviews={true}
        updateCellsBatchingPeriod={50}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  iconButton: {
    padding: 8,
    marginLeft: -8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    fontFamily: 'Georgia',
  },
  searchContainer: {
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    height: '100%',
  },
  listContent: {
    padding: 20,
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  dateContainer: {
    alignItems: 'center',
    paddingRight: 16,
    borderRightWidth: 1,
    borderRightColor: '#F3F4F6',
    marginRight: 16,
    minWidth: 60,
  },
  dateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  yearText: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  contentContainer: {
    flex: 1,
  },
  titleText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
    fontFamily: 'Georgia',
  },
  descText: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 8,
  },
  metaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  countText: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 60,
  },
  emptyText: {
    color: '#9CA3AF',
    fontSize: 14,
  },
});
