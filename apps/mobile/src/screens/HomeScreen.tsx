import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ArrowRight, Edit3 } from 'lucide-react-native';
import React, { useEffect } from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context'
import { RootStackParamList } from '../types/navigation';
import { getChineseDate, getEnglishDate } from '../utils/dateUtils';
import { useTheme } from '../context/ThemeContext';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

export const HomeScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const today = new Date();
  const { todayTheme, loading, refreshTodayTheme } = useTheme();

  // 每次进入页面检查是否需要刷新（可选）
  useEffect(() => {
    if (!todayTheme) {
      refreshTodayTheme();
    }
  }, [todayTheme, refreshTodayTheme]);

  const handleCreate = () => {
    if (todayTheme) {
      navigation.navigate('Create', { 
        themeId: todayTheme.id,
        themeTitle: todayTheme.title,
        fromHome: true
      });
    }
  };

  const handleClose = () => {
    if (todayTheme) {
      // 关闭首页进入主题作品流 (Main Tab)
      navigation.replace('Main', {
        screen: 'Feed',
        params: { 
          themeId: todayTheme.id,
          themeTitle: todayTheme.title,
          themeDesc: todayTheme.description
        },
      });
    }
  };

  if (loading && !todayTheme) {
    return (
      <SafeAreaView style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color="#A3D6B5" />
      </SafeAreaView>
    );
  }

  // 如果没有主题数据，显示默认或重试
  if (!todayTheme) {
    return (
      <SafeAreaView style={styles.container}>
         <View style={styles.content}>
            <Text style={styles.description}>暂无今日主题</Text>
            <TouchableOpacity onPress={refreshTodayTheme} style={{ marginTop: 20 }}>
               <Text style={{ color: '#A3D6B5' }}>点击重试</Text>
            </TouchableOpacity>
         </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header - Date */}
      <View style={styles.header}>
        <Text style={styles.chineseDateText}>{getChineseDate(today)}</Text>
        <Text style={styles.englishDateText}>{getEnglishDate(today)}</Text>
      </View>

      {/* Main Content */}
      <View style={styles.content}>
        <View style={styles.divider} />
        <Text style={styles.label}>今 日 主 题</Text>
        <Text style={styles.title}>{todayTheme.title}</Text>
        <Text style={styles.description}>{todayTheme.description}</Text>
      </View>

      {/* Footer Action */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.createButton} onPress={handleCreate}>
          <Edit3 color="#FFF" size={20} style={styles.icon} />
          <Text style={styles.createButtonText}>记录这一刻</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.skipButton} onPress={handleClose}>
          <Text style={styles.skipButtonText}>去看看大家</Text>
          <ArrowRight color="#9CA3AF" size={16} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF', // 纯白背景
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 20,
  },
  header: {
    width: '100%',
    alignItems: 'center',
    marginTop: 20,
    paddingHorizontal: 20,
  },
  headerTop: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  emptyPlaceholder: {
    width: 24, // 与关闭按钮同宽，保持日期居中
  },
  dateContainer: {
    alignItems: 'center',
  },
  closeButton: {
    padding: 4,
  },
  chineseDateText: {
    fontSize: 12,
    color: '#B0B0B0', // 浅灰色中文日期
    letterSpacing: 2,
    marginBottom: 8,
  },
  englishDateText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#5A6B85', // 蓝灰色英文日期
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 40,
  },
  divider: {
    width: 40,
    height: 1,
    backgroundColor: '#E5E7EB', // 极浅的分割线
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    color: '#A3D6B5', // 浅绿色主题标签
    marginBottom: 32,
    letterSpacing: 4, // 宽字间距
  },
  title: {
    fontSize: 42,
    fontWeight: '400', // 尝试用较细的字重模拟衬线感，或者如果有衬线字体更好
    fontFamily: 'Georgia', // 尝试使用系统衬线字体
    color: '#1F2937', // 深色标题
    marginBottom: 32,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    color: '#9CA3AF', // 灰色描述
    lineHeight: 28,
    textAlign: 'center',
  },
  footer: {
    width: '100%',
    alignItems: 'center',
    paddingBottom: 40,
  },
  createButton: {
    backgroundColor: '#A3D6B5', // 浅绿色按钮
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 100, // 大圆角胶囊形状
    shadowColor: '#A3D6B5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
    marginBottom: 20,
  },
  icon: {
    marginRight: 8,
  },
  createButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
    letterSpacing: 1,
  },
  skipButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  skipButtonText: {
    fontSize: 14,
    color: '#9CA3AF',
    marginRight: 4,
    letterSpacing: 1,
  },
  profileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
  },
  profileIcon: {
    marginRight: 6,
  },
  profileText: {
    fontSize: 12,
    color: '#D1D5DB', // 非常浅的灰色
    letterSpacing: 1,
  },
});
