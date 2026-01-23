import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import {
  CompositeNavigationProp,
  RouteProp,
  useFocusEffect,
  useNavigation,
  useRoute,
  useScrollToTop,
  useIsFocused,
} from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  ArrowUp,
  Bookmark,
  Calendar,
  Heart,
  Info,
  Menu,
  Plus,
  Quote,
  RotateCcw,
  Inbox,
} from 'lucide-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useDoubleTap } from '../hooks/useDoubleTap';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Easing,
  Image,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  DeviceEventEmitter,
  FlatList,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context'
import { MainTabParamList, RootStackParamList } from '../types/navigation';
import { API_URL } from '../config/api';
import { useAuth } from '../context/AuthContext';

type ThemeFeedScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Feed'>,
  NativeStackNavigationProp<RootStackParamList>
>;

type ThemeFeedScreenRouteProp = RouteProp<MainTabParamList, 'Feed'>;

interface Post {
  id: string;
  type: 'photo' | 'drawing' | 'text';
  contentUrl?: string; // 模拟图片链接
  textContent?: string;
  description?: string;
  author: string; // 新增作者字段
  likes: number;
  comments: number;
  timestamp: string;
  isLiked?: boolean;
}

const { width } = Dimensions.get('window');
const CONTAINER_PADDING = 30;
const COLUMN_WIDTH = width - CONTAINER_PADDING * 2;

interface ThemeState {
  id: string;
  title: string;
  subtitle: string;
  isToday: boolean;
  description?: string;
}

// 默认今天的主题数据
const DEFAULT_THEME: ThemeState = {
  id: 'theme_001',
  title: '都市静谧',
  subtitle: '当前主题',
  isToday: true,
};

import { useTheme } from '../context/ThemeContext';

export const ThemeFeedScreen = () => {
  const navigation = useNavigation<ThemeFeedScreenNavigationProp>();

  const route = useRoute<ThemeFeedScreenRouteProp>();
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const { todayTheme, checkForUpdate, hasUpdate, applyUpdate } = useTheme();
  const { userToken } = useAuth();

  // 每次聚焦页面时检查更新
  useFocusEffect(
    useCallback(() => {
      checkForUpdate();
    }, [checkForUpdate]),
  );

  // 侧滑动画值：初始位置在屏幕左侧之外 (-width * 0.7)
  const slideAnim = useRef(new Animated.Value(-width * 0.7)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // 监听菜单状态变化执行动画
  useEffect(() => {
    if (isMenuVisible) {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
          easing: Easing.out(Easing.poly(4)),
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: -width * 0.7,
          duration: 250,
          useNativeDriver: true,
          easing: Easing.in(Easing.poly(4)),
        }),
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isMenuVisible, slideAnim, fadeAnim]);

  const [currentTheme, setCurrentTheme] = useState<ThemeState>(
    todayTheme
      ? {
          ...todayTheme,
          isToday: true,
          subtitle: todayTheme.subtitle || '今日主题',
        }
      : DEFAULT_THEME,
  );
  const [posts, setPosts] = useState<Post[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const fetchPosts = useCallback(
    async (themeId: string, pageToFetch: number, shouldRefresh = false) => {
      try {
        const headers: any = {};
        if (userToken) {
          headers.Authorization = `Bearer ${userToken}`;
        }

        const response = await fetch(
          `${API_URL}/posts?themeId=${themeId}&page=${pageToFetch}&limit=10`,
          { headers },
        );
        const data = await response.json();

        const newPosts = data.items.map((item: any) => ({
          id: item.id,
          type: item.type,
          contentUrl: item.images?.[0]?.url,
          description: item.content,
          author: item.user?.nickname || item.user?.username || '未知用户',
          likes: item._count?.likes || 0,
          comments: item._count?.comments || 0,
          timestamp: new Date(item.createdAt).toLocaleDateString(), // 简单格式化
          isLiked: item.isLiked,
        }));

        if (shouldRefresh) {
          setPosts(newPosts);
        } else {
          setPosts(prev => [...prev, ...newPosts]);
        }

        setHasMore(pageToFetch < data.meta.totalPages);
        setPage(pageToFetch);
      } catch (error) {
        console.error('Fetch posts failed:', error);
      } finally {
        setRefreshing(false);
        setLoadingMore(false);
        setIsLoading(false);
      }
    },
    [userToken],
  );

  // 如果 Context 中有今日主题，且当前没有指定其他主题（如往期），则更新为今日主题
  useEffect(() => {
    if (todayTheme && !route.params?.themeId) {
      setCurrentTheme({
        id: todayTheme.id,
        title: todayTheme.title,
        subtitle: todayTheme.subtitle || '今日主题',
        description: todayTheme.description || '',
        isToday: true,
      });
    }
  }, [todayTheme, route.params?.themeId]);

  // 初始加载和主题切换
  useEffect(() => {
    if (currentTheme?.id) {
      setIsLoading(true);
      fetchPosts(currentTheme.id, 1, true);
    }
  }, [currentTheme?.id, fetchPosts]);

  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [showScrollToTop, setShowScrollToTop] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  const isFocused = useIsFocused();
  useScrollToTop(flatListRef);

  // 监听路由参数，如果是往期回顾传参，则更新主题
  useEffect(() => {
    // 只有当路由参数中的 themeId 存在，且不等于今日主题的 ID 时，才认为是往期回顾
    if (
      route.params?.themeId &&
      (!todayTheme || route.params.themeId !== todayTheme.id)
    ) {
      setCurrentTheme({
        id: route.params.themeId,
        title: route.params.themeTitle || '往期主题',
        subtitle: '往期回顾',
        isToday: false,
      });
    } else if (todayTheme && route.params?.themeId === todayTheme.id) {
      // 如果传来的 ID 就是今日主题 ID，确保状态正确
      setCurrentTheme({
        id: todayTheme.id,
        title: todayTheme.title,
        subtitle: todayTheme.subtitle || '今日主题',
        description: todayTheme.description || '',
        isToday: true,
      });
    }
  }, [route.params, todayTheme]);

  // 监听新帖发布事件
  useEffect(() => {
    const subscription = DeviceEventEmitter.addListener(
      'postCreated',
      (newPostData: any) => {
        // 数据适配
        const newPost: Post = {
          id: newPostData.id,
          type: newPostData.type,
          contentUrl: newPostData.images?.[0]?.url,
          description: newPostData.content,
          author:
            newPostData.user?.nickname ||
            newPostData.user?.username ||
            '未知用户',
          likes: 0,
          comments: 0,
          timestamp: '刚刚',
        };

        setPosts(prev => [newPost, ...prev]);
        // 滚动到顶部
        setTimeout(() => {
          flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
        }, 300); // 稍作延迟等待列表渲染
      },
    );

    const updateSubscription = DeviceEventEmitter.addListener(
      'postUpdated',
      (event: { id: string; changes: any }) => {
        setPosts(prev =>
          prev.map(item => {
            if (item.id === event.id) {
              return { ...item, ...event.changes };
            }
            return item;
          }),
        );
      },
    );

    const deleteSubscription = DeviceEventEmitter.addListener(
      'postDeleted',
      (postId: string) => {
        setPosts(prev => prev.filter(item => item.id !== postId));
      },
    );

    return () => {
      subscription.remove();
      updateSubscription.remove();
      deleteSubscription.remove();
    };
  }, []);

  const handleRefresh = useCallback(() => {
    if (!currentTheme?.id) return;
    setRefreshing(true);
    setTimeout(() => {
      fetchPosts(currentTheme.id, 1, true);
    }, 500);
  }, [currentTheme?.id, fetchPosts]);

  useEffect(() => {
    const tabPressSubscription = DeviceEventEmitter.addListener(
      'tabPressFeed',
      () => {
        flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
        setRefreshing(true);
        handleRefresh();
      },
    );
    return () => tabPressSubscription.remove();
  }, [handleRefresh]);

  const handleLoadMore = () => {
    if (!hasMore || loadingMore || refreshing || !currentTheme?.id) return;
    setLoadingMore(true);
    fetchPosts(currentTheme.id, page + 1, false);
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
      <View style={styles.emptyContainer}>
        <View style={styles.emptyIconCircle}>
          <Inbox size={40} color="#9CA3AF" />
        </View>
        <Text style={styles.emptyText}>暂无内容</Text>
        <Text style={styles.emptySubText}>成为第一个分享此刻的人吧</Text>
      </View>
    );
  };

  const handleScroll = (event: any) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    if (offsetY > 1000) {
      setShowScrollToTop(true);
    } else {
      setShowScrollToTop(false);
    }
  };

  const scrollToTop = () => {
    flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
  };

  const handleBackToToday = () => {
    setCurrentTheme(DEFAULT_THEME);
    navigation.setParams({ themeId: undefined, themeTitle: undefined });

    // 触发刷新状态并滚动回顶部
    flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
    // currentTheme 更新会触发 useEffect 重新加载数据
  };

  const handleCreate = () => {
    navigation.navigate('Create', {
      themeId: currentTheme.id,
      themeTitle: currentTheme.title,
    });
  };

  const handlePostPress = useCallback(
    (postId: string) => {
      navigation.navigate('PostDetail', { postId });
    },
    [navigation],
  );

  const handleMenuPress = () => {
    setIsMenuVisible(true);
  };

  const closeMenu = () => {
    // 先执行关闭动画，再隐藏 Modal (这里为了简单，直接设为 false，动画会在 useEffect 的 else 分支执行，但因为 visible=false，Modal 会直接消失)
    // 正确的做法是：先执行动画，动画结束后 setVisible(false)。
    // 但为了避免复杂的状态管理，我们可以让 Modal 保持 visible，只是透明度变 0？
    // 或者，我们可以只在打开时 setVisible(true)，关闭时先动画再 setVisible(false)。

    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: -width * 0.7,
        duration: 250,
        useNativeDriver: true,
        easing: Easing.in(Easing.poly(4)),
      }),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setIsMenuVisible(false);
    });
  };

  const navigateTo = (screen: 'SavedPosts' | 'About' | 'PastThemes') => {
    closeMenu();
    // 延迟一点跳转，让菜单收起动画看起来顺畅（可选）
    navigation.navigate(screen);
  };

  const renderItem = useCallback(
    ({ item }: { item: Post }) => {
      const isPhotoCard = !!item.contentUrl;

      return (
        <TouchableOpacity
          style={styles.card}
          activeOpacity={0.9}
          onPress={() => handlePostPress(item.id)}
        >
          {isPhotoCard ? (
            <>
              <Image
                source={{ uri: item.contentUrl }}
                style={styles.photoCardImage}
                resizeMode="cover"
              />
              <View style={styles.photoCardBody}>
                <Text style={styles.cardDescription} numberOfLines={1}>
                  {item.description}
                </Text>

                <View style={styles.cardMeta}>
                  <Text style={styles.authorText}>{item.author}</Text>
                  <View style={styles.statsContainer}>
                    <View style={styles.statItem}>
                      <Heart
                        color={item.isLiked ? '#EF4444' : '#999'}
                        fill={item.isLiked ? '#EF4444' : 'transparent'}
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
                <Text style={styles.textCardDescription} numberOfLines={3}>
                  {item.description}
                </Text>
              </View>

              <View
                style={[
                  styles.cardMeta,
                  { marginTop: 12, justifyContent: 'space-between' },
                ]}
              >
                <Text style={styles.authorText}>{item.author}</Text>
                <View style={styles.statsContainer}>
                  <View style={styles.statItem}>
                    <Heart
                      color={item.isLiked ? '#EF4444' : '#999'}
                      fill={item.isLiked ? '#EF4444' : 'transparent'}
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
      );
    },
    [handlePostPress],
  );

  const handleApplyUpdate = () => {
    applyUpdate();
    // 清除路由参数，防止 useEffect 将新主题判定为往期主题
    navigation.setParams({
      themeId: undefined,
      themeTitle: undefined,
      themeDesc: undefined,
    });
    // currentTheme 更新会触发 useEffect 重新加载数据
  };

  const handleHeaderDoubleTap = useDoubleTap(
    () => {
      flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
    },
    () => {
      if (hasUpdate) {
        handleApplyUpdate();
      }
    },
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconButton} onPress={handleMenuPress}>
          <Menu color="#9CA3AF" size={24} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.headerTitleContainer}
          activeOpacity={1}
          onPress={handleHeaderDoubleTap}
        >
          <Text
            style={[styles.headerSubtitle, hasUpdate && styles.updateSubtitle]}
          >
            {hasUpdate ? '✨ 今日主题已更新 · 点击刷新' : currentTheme.subtitle}
          </Text>
          <Text style={styles.headerTitle}>{currentTheme.title}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.iconButton, !currentTheme.isToday && { opacity: 0 }]}
          onPress={handleCreate}
          disabled={!currentTheme.isToday}
        >
          <Plus color="#9CA3AF" size={24} />
        </TouchableOpacity>
      </View>

      <FlatList
        ref={flatListRef}
        data={posts}
        renderItem={({ item }) => (
          <View style={{ width: COLUMN_WIDTH }}>{renderItem({ item })}</View>
        )}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        scrollsToTop={isFocused}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        onScroll={handleScroll}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={!isLoading ? renderEmpty() : null}
        scrollEventThrottle={16}
      />

      {/* Scroll to Top Button */}
      {showScrollToTop && (
        <TouchableOpacity style={styles.scrollTopButton} onPress={scrollToTop}>
          <ArrowUp color="#FFF" size={20} />
        </TouchableOpacity>
      )}

      {/* Floating Time Pill or Back to Today Pill */}
      <View style={styles.floatingPillContainer}>
        {!currentTheme.isToday && (
          <TouchableOpacity
            style={[styles.floatingPill, styles.backToTodayPill]}
            onPress={handleBackToToday}
          >
            <RotateCcw color="#FFF" size={12} style={styles.pillIcon} />
            <Text style={[styles.pillText, { color: '#FFF' }]}>回到今日</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Menu Modal */}
      <Modal
        visible={isMenuVisible}
        transparent={true}
        animationType="none" // 改为 none，完全由 Animated 控制
        onRequestClose={closeMenu}
      >
        <View style={styles.modalOverlayContainer}>
          {/* 背景遮罩，使用 Animated.View 实现渐变 */}
          <Animated.View
            style={[styles.modalOverlayBackground, { opacity: fadeAnim }]}
          >
            <TouchableOpacity
              style={styles.modalOverlayTouch}
              onPress={closeMenu}
            />
          </Animated.View>

          {/* 侧边栏，使用 Animated.View 实现位移 */}
          <Animated.View
            style={[
              styles.menuContainer,
              { transform: [{ translateX: slideAnim }] },
            ]}
          >
            {/* Menu Items - 顶部留白由 container paddingTop 控制 */}
            <TouchableOpacity
              style={[styles.menuItem, { marginTop: 20 }]} // 增加一点顶部间距
              onPress={() => navigateTo('SavedPosts')}
            >
              <Bookmark color="#4B5563" size={20} style={styles.menuIcon} />
              <Text style={styles.menuText}>我的收藏</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => navigateTo('PastThemes')}
            >
              <Calendar color="#4B5563" size={20} style={styles.menuIcon} />
              <Text style={styles.menuText}>往期回顾</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => navigateTo('About')}
            >
              <Info color="#4B5563" size={20} style={styles.menuIcon} />
              <Text style={styles.menuText}>关于我们</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA', // 极浅的灰色背景，让白色卡片突显
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#FAFAFA',
  },
  iconButton: {
    padding: 8,
  },
  headerTitleContainer: {
    alignItems: 'center',
  },
  headerSubtitle: {
    fontSize: 10,
    color: '#D1D5DB', // 极浅灰色
    letterSpacing: 2,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    fontFamily: 'Georgia', // 衬线字体
    letterSpacing: 1,
  },
  scrollContent: {
    paddingHorizontal: CONTAINER_PADDING,
    paddingTop: 20,
    paddingBottom: 80,
  },
  card: {
    marginBottom: 24,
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
    height: 200,
  },
  photoCardBody: {
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 16,
  },
  textCardBody: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
    backgroundColor: '#F9F9F9',
    minHeight: 140,
    justifyContent: 'space-between',
  },
  cardDescription: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 22,
    fontFamily: 'Georgia',
    marginBottom: 8,
  },
  textCardDescription: {
    fontSize: 16, // Larger for text-only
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
    fontSize: 11,
    color: '#9CA3AF', // 浅灰色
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
    fontSize: 11,
    color: '#9CA3AF',
  },
  floatingPillContainer: {
    position: 'absolute',
    bottom: 20,
    width: '100%',
    alignItems: 'center',
    zIndex: 10,
  },
  floatingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  pillIcon: {
    marginRight: 6,
  },
  pillText: {
    fontSize: 10,
    color: '#9CA3AF',
    letterSpacing: 0.5,
  },
  backToTodayPill: {
    backgroundColor: '#8FB4A0', // 使用主题色
    borderColor: '#8FB4A0',
    shadowColor: '#8FB4A0',
    shadowOpacity: 0.3,
  },
  scrollTopButton: {
    position: 'absolute',
    bottom: 80, // Above the tab bar
    right: 20,
    backgroundColor: 'rgba(31, 41, 55, 0.8)', // Semi-transparent dark
    padding: 12,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 10,
  },
  modalOverlayContainer: {
    flex: 1,
    flexDirection: 'row', // 水平布局，左侧是菜单，右侧是剩余空白
  },
  modalOverlayBackground: {
    ...StyleSheet.absoluteFillObject, // 铺满全屏
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalOverlayTouch: {
    flex: 1,
  },
  menuContainer: {
    backgroundColor: '#FFF',
    width: '70%', // 占据 70% 宽度
    height: '100%',
    paddingTop: 60,
    paddingHorizontal: 24,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
    // 移除之前的 elevation 可能会导致在 Android 上无法覆盖，但 Animated.View 应该可以
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F9FAFB',
  },
  menuIcon: {
    marginRight: 16,
  },
  menuText: {
    fontSize: 16,
    color: '#4B5563',
    fontWeight: '500',
  },
  updateSubtitle: {
    color: '#8FB4A0', // 主题色
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 100,
  },
  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  emptySubText: {
    fontSize: 14,
    color: '#9CA3AF',
  },
});
