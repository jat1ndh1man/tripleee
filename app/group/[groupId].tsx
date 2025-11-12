import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  Image,
  Dimensions,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  SlideInUp,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withRepeat,
  withSequence,
} from 'react-native-reanimated';
import { groupService, GroupMessage } from '../../lib/services/groupService';

const { width } = Dimensions.get('window');

export default function GroupDetailScreen() {
  const { groupId } = useLocalSearchParams();
  const [messages, setMessages] = useState<GroupMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [groupInfo, setGroupInfo] = useState<any>(null);
  const [showMembers, setShowMembers] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 5000);
    return () => clearInterval(interval);
  }, [groupId]);

  const fetchMessages = async () => {
    try {
      if (!loading) setLoading(false);
      const messagesData = await groupService.getGroupMessages(groupId as string);
      setMessages(messagesData);
      
      // Mock group info - replace with actual API call
      setGroupInfo({
        name: 'Paris Adventure',
        members: 8,
        destination: 'Paris, France',
      });
    } catch (error: any) {
      console.error('Failed to fetch messages:', error);
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || sending) return;

    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    const tempMessage = newMessage;
    setNewMessage('');
    setSending(true);

    try {
      const message = await groupService.sendGroupMessage(groupId as string, tempMessage);
      setMessages((prev) => [...prev, message]);
      
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    } catch (error: any) {
      console.error('Failed to send message:', error);
      Alert.alert('Error', error.message);
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
      setNewMessage(tempMessage);
    } finally {
      setSending(false);
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
    }
  };

  const getAvatarColor = (name: string) => {
    const colors = [
      ['#ef4444', '#dc2626'],
      ['#f59e0b', '#d97706'],
      ['#10b981', '#059669'],
      ['#3b82f6', '#2563eb'],
      ['#8b5cf6', '#7c3aed'],
      ['#ec4899', '#db2777'],
    ];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  };

  const renderMessage = ({ item, index }: { item: GroupMessage; index: number }) => {
    const showSender = index === 0 || item.sender_id !== messages[index - 1].sender_id;
    const showDate =
      index === 0 ||
      formatDate(item.created_at) !== formatDate(messages[index - 1].created_at);

    return (
      <Animated.View entering={FadeInUp.duration(400).delay(index * 50)}>
        {showDate && (
          <Animated.View entering={FadeIn.duration(400)} style={styles.dateSeparator}>
            <BlurView intensity={80} tint="light" style={styles.dateBlur}>
              <Text style={styles.dateText}>{formatDate(item.created_at)}</Text>
            </BlurView>
          </Animated.View>
        )}

        <View style={styles.messageContainer}>
          <View style={styles.messageRow}>
            {showSender ? (
              <View style={styles.avatarContainer}>
                <LinearGradient
                  colors={getAvatarColor(item.sender.full_name)}
                  style={styles.avatar}
                >
                  <Text style={styles.avatarText}>
                    {item.sender.full_name.charAt(0).toUpperCase()}
                  </Text>
                </LinearGradient>
              </View>
            ) : (
              <View style={styles.avatarSpacer} />
            )}

            <View style={styles.messageContent}>
              {showSender && (
                <Text style={styles.senderName}>{item.sender.full_name}</Text>
              )}
              <View style={styles.messageBubble}>
                <Text style={styles.messageText}>{item.content}</Text>
              </View>
              <Text style={styles.messageTime}>{formatTime(item.created_at)}</Text>
            </View>
          </View>
        </View>
      </Animated.View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <LinearGradient colors={['#0f766e', '#1db584', '#14b8a6']} style={styles.loadingGradient}>
          <Animated.View entering={FadeIn.duration(600)}>
            <View style={styles.loadingIconContainer}>
              <Ionicons name="people" size={48} color="#fff" />
            </View>
          </Animated.View>
          <ActivityIndicator size="large" color="#fff" style={styles.loader} />
          <Text style={styles.loadingText}>Loading group chat...</Text>
        </LinearGradient>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      {/* Enhanced Header */}
      <LinearGradient colors={['#fff', '#f9fafb']} style={styles.header}>
        <TouchableOpacity
          onPress={() => {
            if (Platform.OS !== 'web') {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }
            router.back();
          }}
          style={styles.backButton}
        >
          <Ionicons name="chevron-back" size={28} color="#111827" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.headerInfo}
          activeOpacity={0.8}
          onPress={() => setShowMembers(!showMembers)}
        >
          <View style={styles.groupIconContainer}>
            <LinearGradient colors={['#3b82f6', '#2563eb']} style={styles.groupIcon}>
              <Ionicons name="people" size={24} color="#fff" />
            </LinearGradient>
          </View>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>{groupInfo?.name || 'Group Chat'}</Text>
            <View style={styles.headerSubtitleRow}>
              <Ionicons name="location" size={12} color="#6b7280" />
              <Text style={styles.headerSubtitle}>
                {groupInfo?.destination} • {messages.length} messages
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        <View style={styles.headerActions}>
          {/* <TouchableOpacity
            style={styles.headerActionButton}
            onPress={() => {
              if (Platform.OS !== 'web') {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }
            }}
          >
            <Ionicons name="call-outline" size={22} color="#1db584" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.headerActionButton}
            onPress={() => {
              if (Platform.OS !== 'web') {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }
            }}
          >
            <Ionicons name="ellipsis-vertical" size={22} color="#6b7280" />
          </TouchableOpacity> */}
        </View>
      </LinearGradient>

      {/* Group Members Banner */}
      {showMembers && (
        <Animated.View entering={SlideInUp.duration(300)} style={styles.membersBanner}>
          <BlurView intensity={80} tint="light" style={styles.membersBlur}>
            <View style={styles.membersContent}>
              <View style={styles.membersHeader}>
                <View style={styles.membersHeaderLeft}>
                  <Ionicons name="people" size={18} color="#1db584" />
                  <Text style={styles.membersTitle}>{groupInfo?.members || 8} Members</Text>
                </View>
                <TouchableOpacity onPress={() => setShowMembers(false)}>
                  <Ionicons name="close" size={20} color="#6b7280" />
                </TouchableOpacity>
              </View>
              <View style={styles.membersAvatars}>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                  <View key={i} style={styles.memberAvatarContainer}>
                    <LinearGradient
                      colors={getAvatarColor(`Member ${i}`)}
                      style={styles.memberAvatar}
                    >
                      <Text style={styles.memberAvatarText}>M{i}</Text>
                    </LinearGradient>
                  </View>
                ))}
              </View>
            </View>
          </BlurView>
        </Animated.View>
      )}

      {/* Messages */}
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.messagesList}
        onContentSizeChange={() => {
          setTimeout(() => {
            flatListRef.current?.scrollToEnd({ animated: true });
          }, 100);
        }}
        ListEmptyComponent={
          <Animated.View entering={FadeIn.duration(600)} style={styles.emptyContainer}>
            <View style={styles.emptyIconContainer}>
              <LinearGradient colors={['#dbeafe', '#bfdbfe']} style={styles.emptyIconGradient}>
                <Ionicons name="chatbubbles-outline" size={48} color="#3b82f6" />
              </LinearGradient>
            </View>
            <Text style={styles.emptyTitle}>No messages yet</Text>
            <Text style={styles.emptyText}>
              Be the first to start the conversation in this group!
            </Text>
          </Animated.View>
        }
      />

      {/* Enhanced Input */}
      <View style={styles.inputContainer}>
        <TouchableOpacity
          style={styles.inputButton}
          onPress={() => {
            if (Platform.OS !== 'web') {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }
          }}
        >
          <LinearGradient colors={['#e0f2fe', '#bae6fd']} style={styles.inputButtonGradient}>
            <Ionicons name="add-circle-outline" size={22} color="#0284c7" />
          </LinearGradient>
        </TouchableOpacity>

        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.input}
            value={newMessage}
            onChangeText={setNewMessage}
            placeholder="Message to the group..."
            placeholderTextColor="#9ca3af"
            multiline
            maxLength={1000}
          />
        </View>

        <TouchableOpacity
          style={styles.sendButtonContainer}
          onPress={handleSendMessage}
          disabled={!newMessage.trim() || sending}
          activeOpacity={0.9}
        >
          <LinearGradient
            colors={newMessage.trim() ? ['#1db584', '#16a085'] : ['#e5e7eb', '#d1d5db']}
            style={styles.sendButton}
          >
            {sending ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Ionicons name="send" size={20} color={newMessage.trim() ? '#fff' : '#9ca3af'} />
            )}
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fa',
  },
  loadingContainer: {
    flex: 1,
  },
  loadingGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingIconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  loader: {
    marginTop: 16,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    paddingTop: Platform.OS === 'ios' ? 60 : 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  backButton: {
    padding: 4,
    marginRight: 8,
  },
  headerInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  groupIconContainer: {
    marginRight: 12,
  },
  groupIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 2,
  },
  headerSubtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 4,
  },
  headerActionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
  },
  membersBanner: {
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  membersBlur: {
    paddingVertical: 12,
  },
  membersContent: {
    paddingHorizontal: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  membersHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  membersHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  membersTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  membersAvatars: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  memberAvatarContainer: {
    marginBottom: 4,
  },
  memberAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  memberAvatarText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  messagesList: {
    padding: 16,
    paddingBottom: 8,
  },
  dateSeparator: {
    alignItems: 'center',
    marginVertical: 20,
  },
  dateBlur: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  dateText: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    color: '#6b7280',
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
  },
  messageContainer: {
    marginBottom: 12,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  avatarContainer: {
    marginRight: 10,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  avatarText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  avatarSpacer: {
    width: 36,
    marginRight: 10,
  },
  messageContent: {
    flex: 1,
  },
  senderName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#374151',
    marginBottom: 4,
  },
  messageBubble: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderBottomLeftRadius: 4,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  messageText: {
    fontSize: 15,
    color: '#111827',
    lineHeight: 20,
  },
  messageTime: {
    fontSize: 11,
    color: '#9ca3af',
    marginTop: 4,
    marginLeft: 4,
    fontWeight: '500',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  emptyIconContainer: {
    marginBottom: 24,
  },
  emptyIconGradient: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  emptyText: {
    fontSize: 15,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 22,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 12,
    paddingBottom: Platform.OS === 'ios' ? 34 : 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    gap: 8,
  },
  inputButton: {
    marginBottom: 4,
  },
  inputButtonGradient: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  inputWrapper: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    minHeight: 40,
    justifyContent: 'center',
  },
  input: {
    fontSize: 15,
    maxHeight: 100,
    color: '#111827',
    fontWeight: '400',
  },
  sendButtonContainer: {
    marginBottom: 4,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#1db584',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
});