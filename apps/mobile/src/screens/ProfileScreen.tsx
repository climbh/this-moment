import { useFocusEffect, useIsFocused, useNavigation, useScrollToTop } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BookOpen, Calendar, Clock, Filter, Heart, LogOut, PenTool } from 'lucide-react-native';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  SectionList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  DeviceEventEmitter,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useDoubleTap } from '../hooks/useDoubleTap';
import { useAuthenticatedFetch } from '../hooks/useAuthenticatedFetch';
import { RootStackParamList } from '../types/navigation';
import { ConfirmModal } from '../components/ConfirmModal';
import { BottomSheet } from '../components/BottomSheet';

const CONTAINER_PADDING = 20;

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'PostDetail'>;

interface SectionData {
  title: string;
  data: any[]; // Changed from MonthGroup[] to any[] (posts)
}

export const ProfileScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const { user, userToken, logout } = useAuth();
  const authFetch = useAuthenticatedFetch();
  const { todayTheme } = useTheme();
  
  // Keep track of all fetched posts to perform grouping
  const [allPosts, setAllPosts] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  
  // Filter State
  const [filterYear, setFilterYear] = useState<number | null>(null);
  const [filterMonth, setFilterMonth] = useState<number | null>(null);
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
  const [tempYear, setTempYear] = useState<number | null>(null);
  const [tempMonth, setTempMonth] = useState<number | null>(null);
  const [availableDates, setAvailableDates] = useState<Record<number, number[]>>({});
  const [isLogoutModalVisible, setIsLogoutModalVisible] = useState(false);
  
  useEffect(() => {
    const subscription = DeviceEventEmitter.addListener('postDeleted', (postId: string) => {
      setAllPosts(prev => prev.filter(p => p.id !== postId));
    });
    return () => subscription.remove();
  }, []);

  const sectionListRef = useRef<SectionList<any, SectionData>>(null);
  const isFocused = useIsFocused();
  useScrollToTop(sectionListRef);

  const handleHeaderDoubleTap = useDoubleTap(() => {
    sectionListRef.current?.scrollToLocation({ sectionIndex: 0, itemIndex: 0, animated: true });
  });

  const handleLogout = () => {
    setIsLogoutModalVisible(true);
  };

  const confirmLogout = async () => {
    setIsLogoutModalVisible(false);
    await logout();
  };

  const openFilterModal = () => {
    fetchAvailableDates();
    setTempYear(filterYear || currentYear);
    setTempMonth(filterMonth);
    setIsFilterModalVisible(true);
  };

  const closeFilterModal = () => {
    setIsFilterModalVisible(false);
  };

  const currentYear = new Date().getFullYear();
  // Sort years in descending order
  const years = useMemo(() => {
    return Object.keys(availableDates)
      .map(Number)
      .sort((a, b) => b - a);
  }, [availableDates]);
  
  const months = Array.from({ length: 12 }, (_, i) => i + 1);

  const isMonthDisabled = (month: number) => {
    if (!tempYear) return true;
    const availableMonths = availableDates[tempYear];
    return !availableMonths?.includes(month);
  };

  const applyFilter = () => {
    setFilterYear(tempYear);
    setFilterMonth(tempMonth);
    closeFilterModal();
  };

  const resetFilter = () => {
    setTempYear(null);
    setTempMonth(null);
  };

  // Group posts by Month -> Post (Flattened)
  // We want the section data to be the posts themselves, not a wrapper group
  // But SectionList expects sections to have a 'data' array.
  // To render a custom masonry/list layout per section, we can make 'data' contain the posts directly
  // and render them using renderItem.
  // However, user wants "not square grid". Let's go back to a vertical list of cards,
  // but maybe slightly more compact or different than the main feed?
  // User said "not square grid arrangement".
  // Let's assume user wants a vertical list of cards (like before but grouped by month).
  
  const sections = useMemo(() => {
    const groupedByMonth: SectionData[] = [];
    
    allPosts.forEach(post => {
      const date = new Date(post.createdAt);
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      const monthTitle = `${year}年${month}月`;
      
      let section = groupedByMonth.find(s => s.title === monthTitle);
      if (!section) {
        section = { title: monthTitle, data: [] }; // data will hold posts directly
        groupedByMonth.push(section);
      }
      
      // Add post directly to the section data
      // Note: SectionList renderItem receives this item
      section.data.push({ ...post, _isPost: true }); 
    });
    
    return groupedByMonth;
  }, [allPosts]);

  const fetchAvailableDates = useCallback(async () => {
    if (!userToken) return;
    try {
      const res = await authFetch('/posts/my/dates');
      if (res.status === 401) return;
      const data = await res.json();
      setAvailableDates(data);
    } catch (e) {
      console.error(e);
    }
  }, [userToken, authFetch]);

  const fetchMyPosts = useCallback(async (pageToFetch: number) => {
    if (!userToken) return;
    try {
      let url = `/posts/my?page=${pageToFetch}&limit=10`;
      if (filterYear) url += `&year=${filterYear}`;
      if (filterMonth) url += `&month=${filterMonth}`;

      // Reset data if page 1
      if (pageToFetch === 1) {
        setIsLoading(true);
        setAllPosts([]);
      }

      const res = await authFetch(url);
      if (res.status === 401) return;
      const data = await res.json();
      
      const newItems = data.items;

      if (pageToFetch === 1) {
        setAllPosts(newItems);
      } else {
        setAllPosts(prev => [...prev, ...newItems]);
      }
      
      setHasMore(pageToFetch < data.meta.totalPages);
      setPage(pageToFetch);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingMore(false);
      setIsLoading(false);
    }
  }, [userToken, filterYear, filterMonth, authFetch]);

  useFocusEffect(
    useCallback(() => {
      fetchMyPosts(1);
    }, [fetchMyPosts])
  );

  const handleLoadMore = () => {
    if (loadingMore || !hasMore || isLoading) return;
    setLoadingMore(true);
    fetchMyPosts(page + 1);
  };

  const handlePostPress = useCallback((postId: string) => {
    navigation.navigate('PostDetail', { postId });
  }, [navigation]);

  const renderSectionHeader = ({ section: { title } }: { section: { title: string } }) => (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionHeaderLine} />
      <View style={styles.sectionHeaderContent}>
        <Calendar size={14} color="#8FB4A0" style={{ marginRight: 6 }} />
        <Text style={styles.sectionHeaderText}>{title}</Text>
      </View>
      <View style={styles.sectionHeaderLine} />
    </View>
  );

  const renderItem = useCallback(({ item }: { item: any }) => {
    const date = new Date(item.createdAt);
    const day = date.getDate();
    const time = `${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
    
    return (
      <TouchableOpacity 
        style={styles.compactCard} 
        activeOpacity={0.7}
        onLongPress={async () => {
          // 逻辑删除自己的文章
          const res = await authFetch(`/posts/${item.id}?hard=false`, {
            method: 'DELETE',
          });
          if (res.status === 401) return;
          
          // 从列表中移除
          setAllPosts(prev => prev.filter(p => p.id !== item.id));
        }}
        onPress={() => handlePostPress(item.id)}
      >
        <View style={styles.compactCardLeft}>
          <View style={styles.dateBox}>
             <Text style={styles.dateBoxDay}>{day}</Text>
          </View>
        </View>
        
        <View style={styles.compactCardRight}>
          <Text style={styles.compactContentText} numberOfLines={2}>
            {item.content}
          </Text>
          
          <View style={styles.compactMetaContainer}>
            <View style={styles.timeContainer}>
              <Clock size={12} color="#9CA3AF" style={{ marginRight: 4 }} />
              <Text style={styles.timeText}>
                {time}
              </Text>
            </View>
            {item._count?.likes > 0 && (
              <View style={styles.compactStatItem}>
                <Heart size={10} color="#9CA3AF" style={{ marginRight: 2 }} />
                <Text style={styles.compactStatText}>{item._count.likes}</Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  }, [handlePostPress, authFetch]);

  const renderFooter = () => {
    if (loadingMore) {
        return (
            <View style={{ paddingVertical: 20, alignItems: 'center' }}>
                <ActivityIndicator size="small" color="#9CA3AF" />
            </View>
        );
    }
    if (!hasMore && sections.length > 0) {
        return (
            <View style={styles.footer}>
              <BookOpen color="#C4D7CC" size={24} style={{ marginBottom: 8 }} />
              <Text style={styles.footerText}>THE MOMENT · 记录于心</Text>
            </View>
        );
    }
    return <View style={{ height: 40 }} />;
  };

  const renderEmptyComponent = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconContainer}>
        <PenTool color="#8FB4A0" size={48} />
      </View>
      <Text style={styles.emptyTitle}>暂无创作</Text>
      <Text style={styles.emptySubtitle}>
        {filterYear 
          ? '该时间段下还没有记录这一刻' 
          : '去记录当下的所见、所思、所感吧'}
      </Text>
      <TouchableOpacity 
        style={styles.emptyButton}
        onPress={() => navigation.navigate('Create' as any, {
          themeId: todayTheme?.id,
          themeTitle: todayTheme?.title
        })}
      >
        <Text style={styles.emptyButtonText}>开始创作</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
             <LogOut color="#666" size={20} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.userInfo} activeOpacity={1} onPress={handleHeaderDoubleTap}>
           <Text style={styles.username}>{user?.nickname || user?.username || '未登录'}</Text>
           <View style={styles.divider} />
        </TouchableOpacity>
        
        <TouchableOpacity onPress={openFilterModal} style={styles.filterButton}>
             <Filter color={filterYear || filterMonth ? "#8FB4A0" : "#333"} size={20} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
            {filterYear ? `${filterYear}年${filterMonth ? filterMonth + '月' : ''}` : '创作历史'}
        </Text>
      </View>

      <SectionList<any, SectionData>
        ref={sectionListRef}
        sections={sections}
        renderItem={renderItem}
        renderSectionHeader={renderSectionHeader}
        keyExtractor={(item) => item.id}
        scrollsToTop={isFocused}
        contentContainerStyle={styles.listContent}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={!isLoading ? renderEmptyComponent : null}
        showsVerticalScrollIndicator={false}
        stickySectionHeadersEnabled={true} 
      />

      <BottomSheet
        visible={isFilterModalVisible}
        onClose={closeFilterModal}
        title="筛选日期"
      >
        <ScrollView style={styles.modalBody}>
            <Text style={styles.filterLabel}>年份</Text>
            <View style={styles.filterGrid}>
                {years.map(y => (
                    <TouchableOpacity 
                        key={y} 
                        style={[styles.filterChip, tempYear === y && styles.filterChipActive]}
                        onPress={() => setTempYear(y)}
                    >
                        <Text style={[styles.filterChipText, tempYear === y && styles.filterChipTextActive]}>{y}年</Text>
                    </TouchableOpacity>
                ))}
            </View>

            <Text style={styles.filterLabel}>月份</Text>
            <View style={styles.filterGrid}>
                {months.map(m => {
                    const disabled = isMonthDisabled(m);
                    return (
                        <TouchableOpacity 
                            key={m} 
                            style={[
                                styles.filterChip, 
                                tempMonth === m && styles.filterChipActive,
                                disabled && styles.filterChipDisabled
                            ]}
                            onPress={() => !disabled && setTempMonth(m === tempMonth ? null : m)}
                            activeOpacity={disabled ? 1 : 0.7}
                        >
                            <Text style={[
                                styles.filterChipText, 
                                tempMonth === m && styles.filterChipTextActive,
                                disabled && styles.filterChipTextDisabled
                            ]}>{m}月</Text>
                        </TouchableOpacity>
                    );
                })}
            </View>
        </ScrollView>

        <View style={styles.modalFooter}>
            <TouchableOpacity onPress={resetFilter} style={styles.resetButton}>
                <Text style={styles.resetButtonText}>重置</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={applyFilter} style={styles.applyButton}>
                <Text style={styles.applyButtonText}>确认</Text>
            </TouchableOpacity>
        </View>
      </BottomSheet>

      <ConfirmModal
        visible={isLogoutModalVisible}
        title="退出登录"
        message="确定要退出当前账号吗？"
        onConfirm={confirmLogout}
        onCancel={() => setIsLogoutModalVisible(false)}
        confirmText="退出"
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FCF9', 
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#F9FCF9',
  },
  userInfo: {
    alignItems: 'center',
    marginBottom: 20,
  },
  username: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    fontFamily: 'Georgia',
    fontStyle: 'italic',
  },
  divider: {
    width: 40,
    height: 4,
    backgroundColor: '#8FB4A0',
    marginTop: 8,
    borderRadius: 2,
  },
  listContent: {
    paddingHorizontal: CONTAINER_PADDING,
    paddingBottom: 40,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    color: '#333',
    fontFamily: 'Georgia',
  },
  footer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    opacity: 0.8,
  },
  footerText: {
    fontSize: 12,
    color: '#C4D7CC',
    letterSpacing: 2,
    fontFamily: 'Georgia',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    backgroundColor: '#F9FCF9',
  },
  sectionHeaderLine: {
    height: 1,
    flex: 1,
    backgroundColor: '#E5E7EB',
    marginHorizontal: 10,
  },
  sectionHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  sectionHeaderText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    letterSpacing: 1,
  },
  themeGroupContainer: {
    marginBottom: 16,
  },
  compactCard: {
    flexDirection: 'row',
    marginBottom: 12,
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  compactCardLeft: {
    marginRight: 12,
  },
  dateBox: {
    width: 64,
    height: 64,
    borderRadius: 12,
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOpacity: 0.02,
    shadowRadius: 2,
    elevation: 1,
  },
  dateBoxDay: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#333',
    fontFamily: 'Georgia',
    lineHeight: 30,
  },
  dateBoxLabel: {
    fontSize: 10,
    color: '#9CA3AF',
    marginTop: 0,
  },
  compactCardRight: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  compactContentText: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
    fontFamily: 'Georgia',
    marginBottom: 4,
  },
  compactMetaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeText: {
    fontSize: 12,
    color: '#9CA3AF',
    fontFamily: 'Georgia',
    fontStyle: 'italic',
  },
  compactStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  compactStatText: {
    fontSize: 10,
    color: '#6B7280',
    fontWeight: '500',
  },
  filterButton: {
    position: 'absolute',
    right: 20,
    top: 16,
    padding: 8,
    zIndex: 10,
  },
  logoutButton: {
    position: 'absolute',
    left: 20,
    top: 16,
    padding: 8,
    zIndex: 10,
  },
  modalBody: {
    padding: 20,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 12,
    marginTop: 8,
  },
  filterGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  filterChipActive: {
    backgroundColor: '#E8F5E9',
    borderColor: '#8FB4A0',
  },
  filterChipDisabled: {
    backgroundColor: '#F9FAFB',
    opacity: 0.5,
  },
  filterChipText: {
    fontSize: 14,
    color: '#6B7280',
  },
  filterChipTextActive: {
    color: '#2E7D32',
    fontWeight: '500',
  },
  filterChipTextDisabled: {
    color: '#D1D5DB',
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  resetButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
  },
  resetButtonText: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '500',
  },
  applyButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#8FB4A0',
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: 16,
    color: '#FFF',
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    paddingHorizontal: 40,
  },
  emptyIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#F0F7F4',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
    fontFamily: 'Georgia',
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  emptyButton: {
    paddingVertical: 12,
    paddingHorizontal: 32,
    backgroundColor: '#8FB4A0',
    borderRadius: 24,
    shadowColor: '#8FB4A0',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  emptyButtonText: {
    fontSize: 16,
    color: '#FFF',
    fontWeight: '600',
    letterSpacing: 1,
  },
});
