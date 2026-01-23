import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Camera, Check, Plus, Trash2, X } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  ImageBackground,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
  DeviceEventEmitter,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RootStackParamList } from '../types/navigation';
import { useAuth } from '../context/AuthContext';
import { useAuthenticatedFetch } from '../hooks/useAuthenticatedFetch';
import { ErrorModal } from '../components/ErrorModal';

type CreateScreenRouteProp = RouteProp<RootStackParamList, 'Create'>;
type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Create'>;

export const CreateScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<CreateScreenRouteProp>();
  const params = route.params || {};
  const { themeId, themeTitle } = params;
  const { userToken } = useAuth();
  const authFetch = useAuthenticatedFetch();
  const [images, setImages] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedIndices, setSelectedIndices] = useState<Set<number>>(
    new Set(),
  );
  const [isPublic, setIsPublic] = useState(true);
  const [allowComments, setAllowComments] = useState(true);
  const [onlyToday, setOnlyToday] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [errorModalVisible, setErrorModalVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const scrollViewRef = useRef<ScrollView>(null);
  const slideAnim = useRef(new Animated.Value(400)).current;

  useEffect(() => {
    if (showSettings) {
      slideAnim.setValue(400);
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [showSettings, slideAnim]);

  const closeModal = () => {
    Animated.timing(slideAnim, {
      toValue: 400,
      duration: 250,
      useNativeDriver: true,
    }).start(() => setShowSettings(false));
  };

  const canPublish = images.length > 0 || description.trim().length > 0;

  const handleClose = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.replace('Home');
    }
  };

  const handlePublish = async () => {
    if (!userToken) return;
    setIsPublishing(true);

    try {
      const type = images.length > 0 ? 'photo' : 'text';

      const response = await authFetch('/posts/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          themeId,
          content: description,
          type,
          isPublic,
          images: images.map(url => ({ url })),
          location: '未知位置',
        }),
      });

      if (response.status === 401) return;

      const newPostData = await response.json();
      if (!response.ok) {
        throw new Error(newPostData.message || '发布失败');
      }
      DeviceEventEmitter.emit('postCreated', newPostData);

      // 发布成功后，跳转逻辑
      if (params.fromHome) {
        // 如果是从 Home 页面进入的，发布成功后跳转到 Main Tab (Feed)，展示该主题的内容
        navigation.replace('Main', {
          screen: 'Feed',
          params: { themeId, themeTitle },
        });
      } else {
        // 否则返回上一页
        if (navigation.canGoBack()) {
          navigation.goBack();
        } else {
          navigation.replace('Main', {
            screen: 'Feed',
            params: { themeId, themeTitle },
          });
        }
      }
    } catch (error: any) {
      setErrorMessage(error.message);
      setErrorModalVisible(true);
      console.error(error);
    } finally {
      setIsPublishing(false);
    }
  };

  const handleAddImage = () => {
    // 模拟图片
    const mocks = [
      'https://picsum.photos/200/300?uuid=' +
        '18a80fe9-a7d1-5db9-a858-b4042eb0a7f7',
      'https://picsum.photos/200/300?uuid=' +
        '1bdbd09e-6265-5642-92b0-60f599c7b5fd',
      'https://picsum.photos/200/300?uuid=' +
        'df6ae3da-9ef2-5b4c-942b-0bc416ad4155',
      'https://picsum.photos/200/300?uuid=' +
        'a8473f70-9b7a-57cb-8e9c-35f320d014f8',
      'https://picsum.photos/200/300?uuid=' +
        '1d9505b5-5e60-54a0-80a6-2d7b5aeef8f1',
      'https://picsum.photos/200/300?uuid=' +
        '8169f698-60f1-5bd4-9e28-1219dc103315',
      'https://picsum.photos/200/300?uuid=' +
        'c4bde796-13ec-5404-8264-0f4073e99ae8',
    ];
    const randomImg = mocks[Math.floor(Math.random() * mocks.length)];
    setImages([...images, randomImg]);

    // 自动滚动到最后
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const toggleSelection = (index: number) => {
    const newSet = new Set(selectedIndices);
    if (newSet.has(index)) {
      newSet.delete(index);
    } else {
      newSet.add(index);
    }
    setSelectedIndices(newSet);
  };

  const enterSelectionMode = (index: number) => {
    setIsSelectionMode(true);
    setSelectedIndices(new Set([index]));
  };

  const deleteSelected = () => {
    const newImages = images.filter((_, i) => !selectedIndices.has(i));
    setImages(newImages);
    setIsSelectionMode(false);
    setSelectedIndices(new Set());
  };

  const cancelSelection = () => {
    setIsSelectionMode(false);
    setSelectedIndices(new Set());
  };

  const renderContent = () => {
    if (images.length === 0) {
      return (
        <TouchableOpacity
          style={styles.placeholderContainer}
          onPress={handleAddImage}
        >
          <Camera color="#9CA3AF" size={48} />
          <Text style={styles.placeholderText}>点击上传照片</Text>
        </TouchableOpacity>
      );
    }

    return (
      <View style={styles.previewContainer}>
        <ScrollView
          ref={scrollViewRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.imageList}
        >
          {images.map((uri, index) => (
            <TouchableOpacity
              key={`${index}-${uri}`}
              onLongPress={() => enterSelectionMode(index)}
              onPress={() => isSelectionMode && toggleSelection(index)}
              activeOpacity={0.8}
            >
              <View style={styles.imageCard}>
                <ImageBackground
                  source={{ uri }}
                  style={styles.imagePreview}
                  imageStyle={{ borderRadius: 8 }}
                >
                  {isSelectionMode && (
                    <View
                      style={[
                        styles.checkboxBase,
                        selectedIndices.has(index) && styles.checkboxChecked,
                      ]}
                    >
                      {selectedIndices.has(index) && (
                        <Check size={10} color="#FFF" strokeWidth={3} />
                      )}
                    </View>
                  )}
                </ImageBackground>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
        {isSelectionMode ? (
          <View style={styles.selectionActions}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={cancelSelection}
            >
              <Text style={styles.cancelButtonText}>取消</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.deleteSelectedButton}
              onPress={deleteSelected}
            >
              <Trash2 color="#FFF" size={16} />
              <Text style={styles.deleteSelectedText}>
                删除 ({selectedIndices.size})
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.addButtonBelow}
            onPress={handleAddImage}
          >
            <Plus color="#4B5563" size={20} />
            <Text style={styles.addButtonText}>
              {images.length > 0
                ? `继续添加 (${images.length})`
                : '继续添加照片'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
          <X color="#1F2937" size={28} />
        </TouchableOpacity>

        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle} />
        </View>

        <TouchableOpacity
          onPress={handlePublish}
          style={[
            styles.publishButton,
            (!canPublish || isPublishing) && styles.publishButtonDisabled,
          ]}
          disabled={!canPublish || isPublishing}
        >
          <Text style={styles.publishButtonText}>
            {isPublishing ? '发布中...' : '记录此刻'}
          </Text>
        </TouchableOpacity>
      </View>
      {/* <View style={styles.headerTitleContainer}>
        <Text style={styles.headerTitle}>{themeTitle || '记录此刻'}</Text>
      </View> */}

      {/* Mode Switcher Removed */}

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView style={{ flex: 1 }}>
          <View style={styles.topThemeContainer}>
            <Text style={styles.themeTagText}>#{themeTitle}</Text>
          </View>

          {/* Main Content Area */}
          <View style={styles.content}>{renderContent()}</View>

          {/* Description Input */}
          <View style={styles.formContainer}>
            <View style={styles.minimalDivider} />
            <TextInput
              style={styles.minimalDescInput}
              placeholder="此刻你在想些什么呢"
              placeholderTextColor="#D1D5DB"
              // maxLength={50}
              value={description}
              onChangeText={setDescription}
              multiline
              textAlignVertical="top"
            />
            {/* <Text style={styles.charCountMinimal}>{description.length}/50</Text> */}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Settings Section */}
      {/* <TouchableOpacity 
        style={styles.settingsHeader} 
        onPress={() => setShowSettings(true)}
        activeOpacity={0.7}
      >
        <View style={styles.settingsTitleRow}>
            <Settings size={18} color="#6B7280" />
            <Text style={styles.settingsTitle}>高级设置</Text>
        </View>
        <ChevronRight size={20} color="#9CA3AF" />
      </TouchableOpacity> */}

      <Modal
        animationType="fade"
        transparent={true}
        visible={showSettings}
        onRequestClose={closeModal}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={closeModal}
        >
          <TouchableWithoutFeedback onPress={() => {}}>
            <Animated.View
              style={[
                styles.modalContent,
                { transform: [{ translateY: slideAnim }] },
              ]}
            >
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>高级设置</Text>
                <TouchableOpacity onPress={closeModal}>
                  <X size={24} color="#374151" />
                </TouchableOpacity>
              </View>

              <View style={styles.modalBody}>
                <View style={styles.settingItem}>
                  <Text style={styles.settingLabel}>公开可见</Text>
                  <Switch
                    value={isPublic}
                    onValueChange={setIsPublic}
                    trackColor={{ false: '#E5E7EB', true: '#A3D6B5' }}
                    thumbColor={'#FFF'}
                  />
                </View>
                <View style={styles.settingItem}>
                  <Text style={styles.settingLabel}>允许评论</Text>
                  <Switch
                    value={allowComments}
                    onValueChange={setAllowComments}
                    trackColor={{ false: '#E5E7EB', true: '#A3D6B5' }}
                    thumbColor={'#FFF'}
                  />
                </View>
                <View style={styles.settingItem}>
                  <Text style={styles.settingLabel}>仅在今天显示</Text>
                  <Switch
                    value={onlyToday}
                    onValueChange={setOnlyToday}
                    trackColor={{ false: '#E5E7EB', true: '#A3D6B5' }}
                    thumbColor={'#FFF'}
                  />
                </View>
              </View>
            </Animated.View>
          </TouchableWithoutFeedback>
        </TouchableOpacity>
      </Modal>
      <ErrorModal
        visible={errorModalVisible}
        message={errorMessage}
        onClose={() => setErrorModalVisible(false)}
        title="发布失败"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    // 去掉底边框，更极简
  },
  closeButton: {
    padding: 8,
    marginLeft: -8, // 视觉修正
  },
  headerTitleContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  headerSubtitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#9CA3AF',
    textAlign: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    color: '#1F2937',
    letterSpacing: 1,
  },
  publishButton: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    backgroundColor: '#5FA075', // 激活状态：深绿色
    borderRadius: 20,
  },
  publishButtonDisabled: {
    backgroundColor: '#A3D6B5', // 默认状态：浅绿色
  },
  publishButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  imageList: {
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  imageCard: {
    width: 90,
    height: 120,
    marginRight: 12,
    borderRadius: 8,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    backgroundColor: '#FFF',
  },
  imagePreview: {
    flex: 1,
  },
  checkboxBase: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 14,
    height: 14,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.1)',
    zIndex: 10,
  },
  checkboxChecked: {
    backgroundColor: '#A3D6B5',
    borderColor: '#A3D6B5',
  },
  selectionActions: {
    marginHorizontal: 20,
    marginTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: 44,
  },
  cancelButton: {
    flex: 1,
    marginRight: 12,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    height: '100%',
  },
  cancelButtonText: {
    color: '#6B7280',
    fontSize: 14,
    fontWeight: '500',
  },
  deleteSelectedButton: {
    flex: 2,
    backgroundColor: '#EF4444',
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100%',
  },
  deleteSelectedText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  previewContainer: {
    flex: 1,
  },
  addButtonBelow: {
    marginHorizontal: 20,
    marginTop: 12,
    backgroundColor: '#F9FAFB',
    paddingVertical: 10,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    marginLeft: 8,
    color: '#6B7280',
    fontSize: 13,
    fontWeight: '500',
  },
  content: {
    height: 180,
    marginTop: 10,
    marginBottom: 10,
  },
  placeholderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F7F7F7',
    marginHorizontal: 20,
    borderRadius: 16,
  },
  placeholderText: {
    marginTop: 12,
    color: '#9CA3AF',
    fontSize: 16,
    fontWeight: '500',
  },
  formContainer: {
    paddingHorizontal: 24,
    marginTop: 10,
  },
  minimalTitleInput: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    paddingVertical: 12,
  },
  minimalDivider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 8,
  },
  minimalDescInput: {
    fontSize: 16,
    color: '#4B5563',
    minHeight: 100,
    lineHeight: 24,
    textAlignVertical: 'top',
  },
  charCountMinimal: {
    textAlign: 'right',
    color: '#E5E7EB',
    fontSize: 12,
    marginTop: 4,
  },
  settingsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  settingsTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingsTitle: {
    fontSize: 15,
    color: '#4B5563',
    fontWeight: '500',
    marginLeft: 8,
  },
  settingsContainer: {
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  settingLabel: {
    fontSize: 16,
    color: '#374151',
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 40,
    paddingHorizontal: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  modalBody: {
    marginTop: 8,
  },
  topThemeContainer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    alignItems: 'flex-start',
  },
  themeTagText: {
    fontSize: 13,
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
});
