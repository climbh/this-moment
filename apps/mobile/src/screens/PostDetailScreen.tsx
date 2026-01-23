import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  ArrowLeft,
  Bookmark,
  Globe,
  Heart,
  Lock,
  MoreHorizontal,
  Send,
  X,
} from 'lucide-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  DeviceEventEmitter,
  Dimensions,
  FlatList,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomSheet } from '../components/BottomSheet';
import { ConfirmModal } from '../components/ConfirmModal';
import { useAlert } from '../context/AlertContext';
import { useAuth } from '../context/AuthContext';
import { useAuthenticatedFetch } from '../hooks/useAuthenticatedFetch';
import { RootStackParamList } from '../types/navigation';
import { formatTimeAgo } from '../utils/dateUtils';

type PostDetailScreenRouteProp = RouteProp<RootStackParamList, 'PostDetail'>;
type NavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'PostDetail'
>;

interface Comment {
  id: string;
  user: {
    id: string;
    username: string;
    nickname: string;
    avatarUrl?: string;
  };
  replyToUser?: {
    id: string;
    username: string;
    nickname: string;
    avatarUrl?: string;
  } | null;
  content: string;
  createdAt: string;
  replies?: Comment[];
}

const { width } = Dimensions.get('window');

export const PostDetailScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<PostDetailScreenRouteProp>();
  const { postId } = route.params;
  const { userToken, user } = useAuth();
  const authFetch = useAuthenticatedFetch();
  const { showAlert } = useAlert();

  const [commentText, setCommentText] = useState('');
  const [replyTo, setReplyTo] = useState<{
    id: string;
    user: Comment['user'];
    rootId?: string;
  } | null>(null);

  const [post, setPost] = useState<any>(null);
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [commentCount, setCommentCount] = useState(0);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);

  const [moreModalVisible, setMoreModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deletePostModalVisible, setDeletePostModalVisible] = useState(false);
  const [commentToDelete, setCommentToDelete] = useState<string | null>(null);

  const inputRef = useRef<TextInput>(null);

  const fetchPostDetail = useCallback(async () => {
    try {
      const response = await authFetch(`/posts/${postId}`);
      if (response.status === 401) return;

      if (response.ok) {
        const data = await response.json();
        setPost(data);
        setIsLiked(data.isLiked);
        setIsSaved(data.isSaved);
        setLikeCount(data._count?.likes || 0);
        setCommentCount(data._count?.comments || 0);
      }
    } catch (error) {
      console.error('Fetch post detail failed', error);
    } finally {
      setIsLoading(false);
    }
  }, [postId, authFetch]);

  const fetchComments = useCallback(async () => {
    try {
      const response = await authFetch(`/posts/${postId}/comments`);
      if (response.status === 401) return;

      if (response.ok) {
        const data = await response.json();
        setComments(data);
      }
    } catch (error) {
      console.error('Fetch comments failed', error);
    }
  }, [postId, authFetch]);

  useEffect(() => {
    fetchPostDetail();
    fetchComments();
  }, [fetchPostDetail, fetchComments]);

  // const handleLoadMoreComments = () => {
  //   // 暂未实现分页
  // };

  const handleReply = (
    commentId: string,
    user: Comment['user'],
    rootId?: string,
  ) => {
    setReplyTo({ id: commentId, user, rootId });
    inputRef.current?.focus();
  };

  const cancelReply = () => {
    setReplyTo(null);
    Keyboard.dismiss();
  };

  const handleSend = async () => {
    if (!commentText.trim()) return;
    if (!userToken) {
      showAlert({ title: '提示', message: '请先登录' });
      return;
    }

    setIsSending(true);
    try {
      const payload: any = { content: commentText };
      if (replyTo) {
        payload.parentId = replyTo.id;
      }

      const response = await authFetch(`/posts/${postId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (response.status === 401) return;

      if (response.ok) {
        const newComment = await response.json();

        if (replyTo) {
          // 如果是回复，将新评论添加到对应的父评论下
          const targetRootId = replyTo.rootId || replyTo.id;

          // 手动补全 replyToUser，确保前端即时显示
          if (!newComment.replyToUser) {
            newComment.replyToUser = replyTo.user;
          }

          setComments(prev =>
            prev.map(c => {
              if (c.id === targetRootId) {
                return { ...c, replies: [...(c.replies || []), newComment] };
              }
              return c;
            }),
          );
        } else {
          setComments(prev => [newComment, ...prev]);
        }

        const newCount = commentCount + 1;
        setCommentCount(newCount);
        DeviceEventEmitter.emit('postUpdated', {
          id: postId,
          changes: { comments: newCount },
        });

        setCommentText('');
        setReplyTo(null);
        Keyboard.dismiss();
      } else {
        throw new Error('Failed to send comment');
      }
    } catch {
      showAlert({ title: '发送失败', message: '请稍后重试' });
    } finally {
      setIsSending(false);
    }
  };

  const handleLike = async () => {
    if (!userToken) {
      showAlert({ title: '提示', message: '请先登录' });
      return;
    }
    const prevLiked = isLiked;
    const prevCount = likeCount;

    // Optimistic Update
    const newLiked = !prevLiked;
    const newCount = prevLiked ? prevCount - 1 : prevCount + 1;

    setIsLiked(newLiked);
    setLikeCount(newCount);

    DeviceEventEmitter.emit('postUpdated', {
      id: postId,
      changes: { likes: newCount, isLiked: newLiked },
    });

    try {
      const response = await authFetch(`/posts/${postId}/like`, {
        method: 'POST',
      });
      if (response.status === 401) return;
      if (!response.ok) throw new Error();
    } catch {
      // Rollback
      setIsLiked(prevLiked);
      setLikeCount(prevCount);
      DeviceEventEmitter.emit('postUpdated', {
        id: postId,
        changes: { likes: prevCount, isLiked: prevLiked },
      });
    }
  };

  const handleSave = async () => {
    if (!userToken) {
      showAlert({ title: '提示', message: '请先登录' });
      return;
    }
    const prevSaved = isSaved;
    setIsSaved(!prevSaved);

    try {
      const response = await authFetch(`/posts/${postId}/save`, {
        method: 'POST',
      });
      if (response.status === 401) return;
      if (!response.ok) throw new Error();
    } catch {
      setIsSaved(prevSaved);
    }
  };

  const performDeleteComment = async (commentId: string) => {
    try {
      const res = await authFetch(`/posts/comments/${commentId}`, {
        method: 'DELETE',
      });
      if (res.status === 401) return;
      if (res.ok) {
        fetchComments();
        fetchPostDetail();
      } else {
        showAlert({ title: '删除失败', message: '无法删除评论' });
      }
    } catch (e) {
      console.error(e);
      showAlert({ title: '错误', message: '网络错误' });
    }
  };

  const handleDeleteComment = (commentId: string) => {
    setCommentToDelete(commentId);
    setDeleteModalVisible(true);
  };

  const confirmDelete = () => {
    if (commentToDelete) {
      performDeleteComment(commentToDelete);
    }
    setDeleteModalVisible(false);
  };

  const isOwner = user && post?.user?.id === user.id;

  const performDeletePost = async (hard: boolean) => {
    try {
      const res = await authFetch(`/posts/${postId}?hard=${hard}`, {
        method: 'DELETE',
      });
      if (res.status === 401) return;
      if (res.ok) {
        DeviceEventEmitter.emit('postDeleted', postId);
        navigation.goBack();
      } else {
        showAlert({ title: '删除失败', message: '无法删除文章' });
      }
    } catch (e) {
      console.error(e);
      showAlert({ title: '错误', message: '网络错误' });
    }
  };

  const showDeleteOptions = () => {
    showAlert({
      title: '删除文章',
      message: '请选择删除方式',
      buttons: [
        {
          text: '删除',
          style: 'default',
          onPress: () => performDeletePost(false),
        },
        {
          text: '取消',
          style: 'cancel',
        },
      ],
    });
  };

  const toggleVisibility = async () => {
    if (!isOwner) return;
    try {
      const res = await authFetch(`/posts/${postId}/visibility`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isPublic: !post.isPublic }),
      });
      if (res.status === 401) return;
      if (res.ok) {
        setPost((prev: any) => ({ ...prev, isPublic: !prev.isPublic }));
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (isLoading) {
    return (
      <View
        style={[
          styles.container,
          { justifyContent: 'center', alignItems: 'center' },
        ]}
      >
        <ActivityIndicator size="large" color="#8FB4A0" />
      </View>
    );
  }

  if (!post) {
    return (
      <View
        style={[
          styles.container,
          { justifyContent: 'center', alignItems: 'center' },
        ]}
      >
        <Text style={{ color: '#9CA3AF' }}>未找到内容</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Background Layer - 模拟渐变背景色 */}
      <View style={styles.backgroundLayer} />

      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.iconButton}
          >
            <ArrowLeft color="#1F2937" size={24} />
          </TouchableOpacity>
          <View style={styles.headerRight}>
            <TouchableOpacity onPress={handleSave} style={styles.iconButton}>
              <Bookmark
                color={isSaved ? '#F59E0B' : '#1F2937'}
                fill={isSaved ? '#F59E0B' : 'transparent'}
                size={24}
              />
            </TouchableOpacity>
            {isOwner && (
              <TouchableOpacity
                onPress={() => setMoreModalVisible(true)}
                style={styles.iconButton}
              >
                <MoreHorizontal color="#1F2937" size={24} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* Main Image */}
            {post.images && post.images.length > 0 ? (
              <View style={styles.imageContainer}>
                <FlatList
                  data={post.images}
                  horizontal
                  pagingEnabled
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={(_, index) => index.toString()}
                  onMomentumScrollEnd={e => {
                    const index = Math.round(
                      e.nativeEvent.contentOffset.x / (width - 48),
                    );
                    setCurrentImageIndex(index);
                  }}
                  renderItem={({ item }) => (
                    <View style={styles.imageWrapper}>
                      <Image
                        source={{ uri: item.url }}
                        style={styles.foregroundImage}
                        resizeMode="contain"
                      />
                    </View>
                  )}
                />
                {post.images.length > 1 && (
                  <View style={styles.paginationContainer}>
                    {post.images.map((_: any, i: number) => (
                      <View
                        key={i}
                        style={[
                          styles.paginationDot,
                          i === currentImageIndex && styles.paginationDotActive,
                        ]}
                      />
                    ))}
                  </View>
                )}
              </View>
            ) : null}

            {/* Post Content */}
            <View style={styles.contentContainer}>
              <View style={styles.metaRow}>
                <Text style={styles.dateInfo}>
                  {new Date(post.createdAt).toLocaleDateString()}
                </Text>
                {isOwner && (
                  <TouchableOpacity
                    onPress={toggleVisibility}
                    style={styles.visibilityButton}
                  >
                    {post.isPublic ? (
                      <>
                        <Globe size={14} color="#8FB4A0" />
                        <Text style={[styles.visibilityText, { color: '#8FB4A0' }]}>
                          公开
                        </Text>
                      </>
                    ) : (
                      <>
                        <Lock size={14} color="#9CA3AF" />
                        <Text style={[styles.visibilityText, { color: '#9CA3AF' }]}>
                          私密
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                )}
              </View>
              <Text style={styles.bodyText}>{post.content}</Text>
            </View>

            {/* Likes Section */}
            <View style={styles.likesSection}>
              <View style={styles.avatarsRow}>
                {likeCount > 0 ? (
                  Array.from({ length: Math.min(likeCount, 10) }).map(
                    (_, index: number) => (
                      <View
                        key={index}
                        style={[
                          styles.avatarCircle,
                          {
                            zIndex: 10 - index,
                            marginLeft: index === 0 ? 0 : -10,
                            backgroundColor: '#E5E7EB',
                            overflow: 'hidden',
                          },
                        ]}
                      >
                        <View
                          style={{
                            width: '100%',
                            height: '100%',
                            backgroundColor: ['#ECA88B', '#8FB4A0', '#CBD5E1'][
                              index % 3
                            ],
                          }}
                        />
                      </View>
                    ),
                  )
                ) : (
                  <Text
                    style={{ color: '#9CA3AF', fontSize: 12, marginRight: 8 }}
                  >
                    成为第一个点赞的人
                  </Text>
                )}
              </View>
              {likeCount > 0 && (
                <Text style={styles.likesText}>{likeCount}人喜欢了这一刻</Text>
              )}
              <TouchableOpacity onPress={handleLike}>
                <Heart
                  color={isLiked ? '#EF4444' : '#EF4444'}
                  fill={isLiked ? '#EF4444' : 'transparent'}
                  size={24}
                />
              </TouchableOpacity>
            </View>

            {/* Comments List */}
            <View style={styles.commentsList}>
              {comments.map(comment => (
                <View key={comment.id} style={styles.commentItem}>
                  <TouchableOpacity
                    onPress={() => handleReply(comment.id, comment.user)}
                    onLongPress={() => {
                      if (user && comment.user.id === user.id) {
                        handleDeleteComment(comment.id);
                      }
                    }}
                  >
                    <View style={styles.commentHeader}>
                      <Text style={styles.commentUser}>
                        {comment.user.nickname || comment.user.username}
                      </Text>
                    </View>
                    <Text style={styles.commentContent}>{comment.content}</Text>
                    <Text style={styles.commentTime}>
                      {formatTimeAgo(comment.createdAt)}
                    </Text>
                  </TouchableOpacity>

                  {/* Render Replies */}
                  {comment.replies &&
                    comment.replies.map(reply => (
                      <View key={reply.id} style={styles.replyItem}>
                        <TouchableOpacity
                          onPress={() =>
                            handleReply(reply.id, reply.user, comment.id)
                          }
                          onLongPress={() => {
                            if (user && reply.user.id === user.id) {
                              handleDeleteComment(reply.id);
                            }
                          }}
                        >
                          <View style={styles.commentHeader}>
                            <Text style={styles.replyUser}>
                              {reply.user.nickname || reply.user.username}
                            </Text>
                          </View>
                          <Text style={styles.commentContent}>
                            {reply.replyToUser && (
                              <Text style={{ color: '#6B7280' }}>
                                回复 {reply.replyToUser.nickname || reply.replyToUser.username}:{' '}
                              </Text>
                            )}
                            {reply.content}
                          </Text>
                          <Text style={styles.commentTime}>
                            {formatTimeAgo(reply.createdAt)}
                          </Text>
                        </TouchableOpacity>
                      </View>
                    ))}
                </View>
              ))}

              {/* Load More Button */}
              {/* <TouchableOpacity 
                style={styles.loadMoreButton} 
                onPress={handleLoadMoreComments}
                disabled={isLoadingComments}
              >
                {isLoadingComments ? (
                  <ActivityIndicator size="small" color="#9CA3AF" />
                ) : (
                  <Text style={styles.loadMoreText}>查看更多评论</Text>
                )}
              </TouchableOpacity> */}
            </View>

            {/* 底部留白，防止内容被输入框遮挡 */}
            <View style={{ height: 100 }} />
          </ScrollView>

          {/* Bottom Input Bar */}
          <View style={styles.inputBar}>
            {replyTo && (
              <View style={styles.replyBar}>
                <Text style={styles.replyToText}>
                  回复 @{replyTo.user.nickname || replyTo.user.username}
                </Text>
                <TouchableOpacity onPress={cancelReply}>
                  <X color="#9CA3AF" size={16} />
                </TouchableOpacity>
              </View>
            )}
            <View style={styles.inputWrapper}>
              <TextInput
                ref={inputRef}
                style={styles.input}
                placeholder={
                  replyTo
                    ? `回复 @${
                        replyTo.user.nickname || replyTo.user.username
                      }...`
                    : '善言结善果...'
                }
                placeholderTextColor="#9CA3AF"
                value={commentText}
                onChangeText={setCommentText}
              />
              <TouchableOpacity onPress={handleSend} disabled={isSending}>
                {isSending ? (
                  <ActivityIndicator size="small" color="#8FB4A0" />
                ) : (
                  <Send
                    color={commentText.trim() ? '#8FB4A0' : '#D1D5DB'}
                    size={20}
                  />
                )}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>

      <BottomSheet
        visible={moreModalVisible}
        onClose={() => setMoreModalVisible(false)}
        title="更多操作"
      >
        <TouchableOpacity
          style={styles.bottomSheetItem}
          onPress={() => {
            setMoreModalVisible(false);
            showDeleteOptions();
          }}
        >
          <Text style={styles.bottomSheetItemText}>删除文章</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.bottomSheetItemCancel}
          onPress={() => setMoreModalVisible(false)}
        >
          <Text style={styles.bottomSheetCancelText}>取消</Text>
        </TouchableOpacity>
      </BottomSheet>

      <ConfirmModal
        visible={deletePostModalVisible}
        title="删除文章"
        message="确定要删除这篇文章吗？"
        onConfirm={() => {
          setDeletePostModalVisible(false);
          performDeletePost(false);
        }}
        onCancel={() => setDeletePostModalVisible(false)}
      />

      <ConfirmModal
        visible={deleteModalVisible}
        title="删除评论"
        message="确定要删除这条评论吗？"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteModalVisible(false)}
        confirmText="删除"
        cancelText="取消"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FDFBF7', // 米白色底
  },
  backgroundLayer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#FDFBF7',
    // 这里如果支持渐变库，可以放 LinearGradient
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    padding: 8,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
  },
  imageContainer: {
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
    marginBottom: 32,
    alignItems: 'center',
  },
  paginationContainer: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: 16,
    alignSelf: 'center',
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    marginHorizontal: 4,
  },
  paginationDotActive: {
    backgroundColor: '#FFF',
    width: 20,
  },
  imageWrapper: {
    width: width - 48,
    height: width - 48,
    borderRadius: 12,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  foregroundImage: {
    width: '100%',
    height: '100%',
  },
  contentContainer: {
    marginBottom: 32,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  dateInfo: {
    fontSize: 14,
    color: '#8FB4A0', // 莫兰迪绿
    letterSpacing: 1,
    marginRight: 12,
  },
  visibilityButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  visibilityText: {
    fontSize: 12,
    marginLeft: 4,
    fontWeight: '500',
  },
  themeText: {
    fontSize: 13,
    color: '#9CA3AF', // 浅灰色，与日期区分
    fontWeight: '400',
  },
  bodyText: {
    fontSize: 16,
    lineHeight: 28,
    color: '#4B5563',
    textAlign: 'justify',
    fontFamily: 'Georgia',
  },
  likesSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    marginBottom: 24,
  },
  avatarsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#FFF',
  },
  likesText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 14,
    color: '#666',
    fontFamily: 'Georgia',
  },
  commentsList: {
    marginBottom: 20,
  },
  commentItem: {
    marginBottom: 20,
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  commentUser: {
    fontSize: 14,
    color: '#8FB4A0',
    fontWeight: '500',
  },
  commentTime: {
    fontSize: 10,
    color: '#D1D5DB', // 更浅的灰色
    marginTop: 4,
  },
  commentContent: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 22,
  },
  replyItem: {
    marginTop: 12,
    marginLeft: 32, // 缩进
    paddingLeft: 12,
    borderLeftWidth: 2,
    borderLeftColor: '#F3F4F6',
  },
  replyUser: {
    fontSize: 14,
    color: '#ECA88B', // 回复者名字颜色区分
    fontWeight: '500',
  },
  inputBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(253, 251, 247, 0.98)', // 稍微不透明一点
    paddingHorizontal: 20,
    paddingVertical: 12,
    paddingBottom: Platform.OS === 'ios' ? 0 : 12,
  },
  replyBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  replyToText: {
    fontSize: 12,
    color: '#8FB4A0',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    marginRight: 10,
    padding: 0, // 修正 Android padding
    // textAlignVertical: 'center', // 移除此属性，单行输入框默认对齐通常更好
    height: 24, // 显式设置高度，确保 placeholder 不被遮挡
    ...Platform.select({
      android: {
        includeFontPadding: false,
        paddingVertical: 0,
      },
    }),
  },
  loadMoreButton: {
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    marginBottom: 20,
  },
  loadMoreText: {
    color: '#9CA3AF',
    fontSize: 13,
  },
  bottomSheetItem: {
    paddingVertical: 16,
    alignItems: 'center',
    // borderBottomWidth: 1,
    // borderBottomColor: '#F3F4F6',
  },
  bottomSheetItemCancel: {
    paddingVertical: 16,
    alignItems: 'center'
  },
  bottomSheetItemText: {
    fontSize: 16,
    color: '#EF4444',
    fontWeight: '500',
  },
  bottomSheetCancelText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
});
