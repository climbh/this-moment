import { useFocusEffect, useIsFocused, useNavigation, useScrollToTop } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ArrowLeft, Heart, Quote, Search } from 'lucide-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, DeviceEventEmitter, Dimensions, FlatList, Image, SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { API_URL } from '../config/api';
import { useAuth } from '../context/AuthContext';
import { RootStackParamList } from '../types/navigation';
import { useDoubleTap } from '../hooks/useDoubleTap';

const { width } = Dimensions.get('window');
const CONTAINER_PADDING = 20;
const COLUMN_WIDTH = width - CONTAINER_PADDING * 2;

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'SavedPosts'>;

export const SavedPostsScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const { userToken } = useAuth();
  
  useEffect(() => {
    const subscription = DeviceEventEmitter.addListener('postDeleted', (postId: string) => {
      setPosts(prev => prev.filter(p => p.id !== postId));
    });
    return () => subscription.remove();
  }, []);
  
  const [posts, setPosts] = useState<any[]>([]);
  const [loadingMore, setLoadingMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const flatListRef = useRef<FlatList>(null);
  const isFocused = useIsFocused();
  useScrollToTop(flatListRef);

  const handleHeaderDoubleTap = useDoubleTap(() => {
    flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
  });

  const fetchSavedPosts = useCallback(async (pageToFetch: number, search: string = '', shouldRefresh = false) => {
    if (!userToken) return;
    try {
      const url = `${API_URL}/posts/saved?page=${pageToFetch}&limit=10${search ? `&search=${encodeURIComponent(search)}` : ''}`;
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${userToken}` }
      });
      const data = await response.json();
      
      const newPosts = data.items.map((item: any) => ({
        id: item.id,
        type: item.type,
        images: item.images?.map((img: any) => img.url) || [],
        description: item.content,
        author: item.user?.nickname || item.user?.username,
        avatarUrl: item.user?.avatarUrl,
        likes: item._count?.likes || 0,
        comments: item._count?.comments || 0,
        isLiked: item.isLiked,
        timestamp: new Date(item.savedAt).toLocaleDateString(),
        theme: item.theme?.title,
      }));

      if (shouldRefresh) {
        setPosts(newPosts);
      } else {
        setPosts(prev => [...prev, ...newPosts]);
      }
      
      setHasMore(pageToFetch < data.meta.totalPages);
      setPage(pageToFetch);
    } catch (error) {
       console.error('Fetch saved posts failed', error);
    } finally {
       setIsLoading(false);
       setLoadingMore(false);
    }
  }, [userToken]);

  useFocusEffect(
    useCallback(() => {
      const timer = setTimeout(() => {
        fetchSavedPosts(1, searchQuery, true);
      }, 300);
      return () => clearTimeout(timer);
    }, [searchQuery, fetchSavedPosts])
  );

  const handleSearch = (text: string) => {
    setSearchQuery(text);
  };

  const handlePostPress = useCallback((postId: string) => {
    navigation.navigate('PostDetail', { postId });
  }, [navigation]);

  const handleLoadMore = () => {
    if (!hasMore || loadingMore || isLoading) return;
    setLoadingMore(true);
    fetchSavedPosts(page + 1, searchQuery);
  };

  const renderFooter = () => {
    if (loadingMore || (isLoading && posts.length > 0)) {
      return (
        <View style={{ paddingVertical: 20, alignItems: 'center' }}>
          <ActivityIndicator size="small" color="#9CA3AF" />
          <Text style={{ color: '#9CA3AF', fontSize: 12, marginTop: 8 }}>
            加载更多...
          </Text>
        </View>
      );
    }
    if (!hasMore && posts.length > 0) {
      return (
        <View style={{ paddingVertical: 20, alignItems: 'center' }}>
          <Text style={{ color: '#D1D5DB', fontSize: 12 }}>- 到底啦 -</Text>
        </View>
      );
    }
    return <View style={{ height: 20 }} />;
  };
  
  const renderEmpty = () => {
    if (isLoading) return null;
    return (
      <View style={{ alignItems: 'center', marginTop: 100 }}>
        <Text style={{ color: '#9CA3AF' }}>暂无收藏内容</Text>
      </View>
    );
  };

  const renderItem = useCallback(({ item }: { item: any }) => {
    const hasImages = item.images && item.images.length > 0;
    const contentUrl = hasImages ? item.images[0] : null;
    
    return (
      <View style={{ width: COLUMN_WIDTH }}>
        <TouchableOpacity 
          style={styles.card} 
          activeOpacity={0.9}
          onPress={() => handlePostPress(item.id)}
        >
          {contentUrl ? (
            <>
              <Image
                source={{ uri: contentUrl }}
                style={styles.photoCardImage}
                resizeMode="cover"
              />
              <View style={styles.photoCardBody}>
                <Text style={styles.cardDescription} numberOfLines={3}>{item.description}</Text>
                
                <View style={styles.cardMeta}>
                  <Text style={styles.authorText}>{item.author}</Text>
                  <View style={styles.statsContainer}>
                    <View style={styles.statItem}>
                      <Heart 
                        color={item.isLiked ? "#EF4444" : "#999"} 
                        fill={item.isLiked ? "#EF4444" : "transparent"} 
                        size={14}
                        style={styles.statIcon}
                      />
                      <Text style={styles.statText}>{item.likes}</Text>
                    </View>
                  </View>
                </View>
              </View>
            </>
          ) : (
            <View style={styles.textCardBody}>
              <View>
                <View style={{ alignItems: 'center', marginBottom: 12 }}>
                  <Quote size={24} fill="#E5E7EB" color="#E5E7EB" />
                </View>
                <Text style={styles.textCardDescription} numberOfLines={5}>
                  {item.description}
                </Text>
              </View>
              
              <View style={[styles.cardMeta, { marginTop: 12, justifyContent: 'space-between' }]}>
                <Text style={styles.authorText}>{item.author}</Text>
                <View style={styles.statsContainer}>
                  <View style={styles.statItem}>
                    <Heart 
                      color={item.isLiked ? "#EF4444" : "#999"} 
                      fill={item.isLiked ? "#EF4444" : "transparent"} 
                      size={14}
                      style={styles.statIcon}
                    />
                    <Text style={styles.statText}>{item.likes}</Text>
                  </View>
                </View>
              </View>
            </View>
          )}
        </TouchableOpacity>
      </View>
    );
  }, [handlePostPress]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconButton}>
          <ArrowLeft color="#1F2937" size={24} />
        </TouchableOpacity>
        <TouchableOpacity activeOpacity={1} onPress={handleHeaderDoubleTap}>
          <Text style={styles.headerTitle}>我的收藏</Text>
        </TouchableOpacity>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Search color="#9CA3AF" size={20} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="搜索作者、主题、时间..."
            placeholderTextColor="#9CA3AF"
            value={searchQuery}
            onChangeText={handleSearch}
            returnKeyType="search"
          />
        </View>
      </View>

      <FlatList
        ref={flatListRef}
        data={posts}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        scrollsToTop={isFocused}
        contentContainerStyle={styles.listContent}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={!isLoading ? renderEmpty : null}
        initialNumToRender={8}
        maxToRenderPerBatch={10}
        windowSize={10}
        removeClippedSubviews={true}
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
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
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
    paddingHorizontal: CONTAINER_PADDING,
    paddingTop: 10,
    paddingBottom: 40,
  },
  card: {
    marginBottom: 24, // Increased vertical margin for single column
    backgroundColor: '#FFF',
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  photoCardImage: {
    width: '100%',
    height: 200, // Reduced height
  },
  photoCardBody: {
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 6,
  },
  textCardBody: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
    backgroundColor: '#F9F9F9',
    minHeight: 140, // Reduced height
    justifyContent: 'space-between',
  },
  cardDescription: {
    fontSize: 14, // Reduced font size
    color: '#374151',
    lineHeight: 22,
    fontFamily: 'Georgia',
    marginBottom: 8,
  },
  textCardDescription: {
    fontSize: 16, // Reduced font size
    color: '#1F2937',
    lineHeight: 26,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  cardMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  authorText: {
    fontSize: 11, // Reduced font size
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
  statsContainer: {
    flexDirection: 'row',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 16,
  },
  statIcon: {
    marginRight: 4,
  },
  statText: {
    fontSize: 11, // Reduced font size
    color: '#9CA3AF',
  },
});
