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
  Image,
  ActivityIndicator,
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
  SlideInRight,
  SlideInLeft,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withRepeat,
  withSequence,
} from 'react-native-reanimated';
import { chatService } from '../../lib/services/chatService';
import { Message } from '../../lib/types';

const { width } = Dimensions.get('window');

export default function ChatScreen() {
  const { userId } = useLocalSearchParams();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [otherUser, setOtherUser] = useState<any>(null);
  const [isTyping, setIsTyping] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  const typingDot1 = useSharedValue(1);
  const typingDot2 = useSharedValue(1);
  const typingDot3 = useSharedValue(1);

  useEffect(() => {
    initializeChat();
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [userId]);

  useEffect(() => {
    // Simulate typing indicator animation
    if (isTyping) {
      typingDot1.value = withRepeat(
        withSequence(withSpring(1.5), withSpring(1)),
        -1,
        false
      );
      typingDot2.value = withRepeat(
        withSequence(withSpring(1.5), withSpring(1)),
        -1,
        false
      );
      typingDot3.value = withRepeat(
        withSequence(withSpring(1.5), withSpring(1)),
        -1,
        false
      );
    }
  }, [isTyping]);

  const initializeChat = async () => {
    try {
      setLoading(true);
      const { conversation, otherUser: user } = await chatService.initializeChat(
        userId as string
      );
      setOtherUser(user);
      await fetchMessages();
    } catch (error: any) {
      console.error('Failed to initialize chat:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async () => {
    try {
      const messagesData = await chatService.getMessages(userId as string);
      setMessages(messagesData);
    } catch (error: any) {
      console.error('Failed to fetch messages:', error);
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
      const message = await chatService.sendMessage(userId as string, tempMessage);
      setMessages((prev) => [...prev, message]);
      
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    } catch (error: any) {
      console.error('Failed to send message:', error);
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
        year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined,
      });
    }
  };

  const renderMessage = ({ item, index }: { item: Message; index: number }) => {
    const isCurrentUser = item.sender_id !== userId;
    const showDate =
      index === 0 ||
      formatDate(item.created_at) !== formatDate(messages[index - 1].created_at);

    return (
      <Animated.View 
        entering={isCurrentUser ? SlideInRight.duration(400) : SlideInLeft.duration(400)}
      >
        {showDate && (
          <Animated.View entering={FadeIn.duration(400)} style={styles.dateSeparator}>
            <BlurView intensity={80} tint="light" style={styles.dateBlur}>
              <Text style={styles.dateText}>{formatDate(item.created_at)}</Text>
            </BlurView>
          </Animated.View>
        )}

        <View
          style={[
            styles.messageContainer,
            isCurrentUser ? styles.currentUserMessage : styles.otherUserMessage,
          ]}
        >
          {!isCurrentUser && (
            <Image
              source={{
                uri: item.sender.profile_photos?.[0] || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100',
              }}
              style={styles.messageAvatar}
            />
          )}

          <View style={styles.messageContent}>
            {isCurrentUser ? (
              <View style={styles.currentUserBubbleContainer}>
                <LinearGradient
                  colors={['#1db584', '#16a085']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.messageBubble}
                >
                  <Text style={styles.currentUserText}>{item.content}</Text>
                </LinearGradient>
              </View>
            ) : (
              <View style={[styles.messageBubble, styles.otherUserBubble]}>
                <Text style={styles.otherUserText}>{item.content}</Text>
              </View>
            )}
            
            <View
              style={[
                styles.messageFooter,
                isCurrentUser && styles.currentUserFooter,
              ]}
            >
              <Text style={styles.messageTime}>{formatTime(item.created_at)}</Text>
              {isCurrentUser && (
                <View style={styles.statusContainer}>
                  {item.is_read ? (
                    <Ionicons name="checkmark-done" size={14} color="#1db584" />
                  ) : (
                    <Ionicons name="checkmark" size={14} color="#9ca3af" />
                  )}
                </View>
              )}
            </View>
          </View>
        </View>
      </Animated.View>
    );
  };

  const TypingIndicator = () => {
    const dot1Style = useAnimatedStyle(() => ({
      transform: [{ scale: typingDot1.value }],
    }));
    const dot2Style = useAnimatedStyle(() => ({
      transform: [{ scale: typingDot2.value }],
    }));
    const dot3Style = useAnimatedStyle(() => ({
      transform: [{ scale: typingDot3.value }],
    }));

    return (
      <Animated.View entering={FadeInUp.duration(300)} style={styles.typingContainer}>
        <Image
          source={{
            uri: otherUser?.profile_photos?.[0] || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100',
          }}
          style={styles.typingAvatar}
        />
        <View style={styles.typingBubble}>
          <View style={styles.typingDots}>
            <Animated.View style={[styles.typingDot, dot1Style]} />
            <Animated.View style={[styles.typingDot, dot2Style]} />
            <Animated.View style={[styles.typingDot, dot3Style]} />
          </View>
        </View>
      </Animated.View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <LinearGradient
          colors={['#0f766e', '#1db584', '#14b8a6']}
          style={styles.loadingGradient}
        >
          <Animated.View entering={FadeIn.duration(600)}>
            <View style={styles.loadingIconContainer}>
              <Ionicons name="chatbubbles" size={48} color="#fff" />
            </View>
          </Animated.View>
          <ActivityIndicator size="large" color="#fff" style={styles.loader} />
          <Text style={styles.loadingText}>Loading conversation...</Text>
        </LinearGradient>
      </View>
    );
  }

  if (!otherUser) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={64} color="#ef4444" />
        <Text style={styles.errorText}>User not found</Text>
        <TouchableOpacity 
          onPress={() => router.back()}
          style={styles.errorButton}
        >
          <Text style={styles.errorButtonText}>Go Back</Text>
        </TouchableOpacity>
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
      <LinearGradient
        colors={['#fff', '#f9fafb']}
        style={styles.header}
      >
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

        <TouchableOpacity style={styles.headerUserInfo} activeOpacity={0.8}>
          <View style={styles.avatarContainer}>
            <Image
              source={{
                uri: otherUser.profile_photos?.[0] || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100',
              }}
              style={styles.headerAvatar}
            />
            <View style={styles.onlineIndicator} />
          </View>

          <View style={styles.headerInfo}>
            <View style={styles.headerNameContainer}>
              <Text style={styles.headerName} numberOfLines={1}>
                {otherUser.full_name}
              </Text>
              {otherUser.is_verified && (
                <LinearGradient
                  colors={['#10b981', '#059669']}
                  style={styles.verifiedBadge}
                >
                  <Ionicons name="checkmark" size={12} color="#fff" />
                </LinearGradient>
              )}
            </View>
            <Text style={styles.headerStatus}>Active now</Text>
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
              <LinearGradient
                colors={['#e0f2fe', '#bae6fd']}
                style={styles.emptyIconGradient}
              >
                <Text style={styles.emptyEmoji}>👋</Text>
              </LinearGradient>
            </View>
            <Text style={styles.emptyTitle}>Start the conversation</Text>
            <Text style={styles.emptyText}>
              Say hi to {otherUser.full_name} and start planning your trip together!
            </Text>
          </Animated.View>
        }
        ListFooterComponent={isTyping ? <TypingIndicator /> : null}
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
          <LinearGradient
            colors={['#e0f2fe', '#bae6fd']}
            style={styles.inputButtonGradient}
          >
            <Ionicons name="image-outline" size={22} color="#0284c7" />
          </LinearGradient>
        </TouchableOpacity>

        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.input}
            value={newMessage}
            onChangeText={setNewMessage}
            placeholder={`Message ${otherUser.full_name}...`}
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
              <Ionicons 
                name="send" 
                size={20} 
                color={newMessage.trim() ? '#fff' : '#9ca3af'} 
              />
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#f9fafb',
  },
  errorText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginTop: 16,
    marginBottom: 24,
  },
  errorButton: {
    backgroundColor: '#1db584',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  errorButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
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
  headerUserInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 12,
  },
  headerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#fff',
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#10b981',
    borderWidth: 2,
    borderColor: '#fff',
  },
  headerInfo: {
    flex: 1,
  },
  headerNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
    gap: 6,
  },
  headerName: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
  },
  verifiedBadge: {
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerStatus: {
    fontSize: 13,
    color: '#10b981',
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
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'flex-end',
  },
  currentUserMessage: {
    justifyContent: 'flex-end',
  },
  otherUserMessage: {
    justifyContent: 'flex-start',
  },
  messageAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 8,
    borderWidth: 2,
    borderColor: '#fff',
  },
  messageContent: {
    maxWidth: '75%',
  },
  currentUserBubbleContainer: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#1db584',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  messageBubble: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
  },
  otherUserBubble: {
    backgroundColor: '#fff',
    borderBottomLeftRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
  },
  currentUserText: {
    color: '#fff',
    fontWeight: '500',
  },
  otherUserText: {
    color: '#111827',
    fontWeight: '400',
  },
  messageFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 4,
    paddingHorizontal: 4,
  },
  currentUserFooter: {
    justifyContent: 'flex-end',
  },
  messageTime: {
    fontSize: 11,
    color: '#9ca3af',
    fontWeight: '500',
  },
  statusContainer: {
    marginLeft: 2,
  },
  typingContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 12,
    marginTop: 8,
  },
  typingAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 8,
  },
  typingBubble: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    borderBottomLeftRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  typingDots: {
    flexDirection: 'row',
    gap: 4,
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#9ca3af',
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
  emptyEmoji: {
    fontSize: 48,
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