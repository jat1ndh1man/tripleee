import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  RefreshControl,
  Platform,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import Animated, {
  FadeInDown,
  FadeInUp,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
} from 'react-native-reanimated';
import api from '../../lib/api';
import { Match } from '../../lib/types';

const { width } = Dimensions.get('window');

export default function MatchesScreen() {
  const [activeTab, setActiveTab] = useState<'matches' | 'likes'>('matches');
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const pulseAnimation = useSharedValue(1);

  useEffect(() => {
    fetchMatches();
    pulseAnimation.value = withRepeat(withSpring(1.15, { damping: 2 }), -1, true);
  }, []);

  const fetchMatches = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/matches');
      setMatches(response.data.matches || []);
    } catch (error) {
      console.error('Failed to fetch matches:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    await fetchMatches();
    setRefreshing(false);
  };

  const handleTabChange = (tab: 'matches' | 'likes') => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    setActiveTab(tab);
  };

const formatTime = (timestamp: string) => {
  const date = new Date(timestamp);
  if (isNaN(date.getTime())) return "Invalid date";

  const now = new Date();
  const diffInMs = now.getTime() - date.getTime();
  const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
  const diffInHours = Math.floor(diffInMinutes / 60);
  const diffInDays = Math.floor(diffInHours / 24);

  if (diffInMinutes < 1) return "Just now";
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  if (diffInHours < 24) return `${diffInHours}h ago`;
  return `${diffInDays}d ago`;
};


  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new':
        return ['#10b981', '#059669'];
      case 'planning':
        return ['#3b82f6', '#2563eb'];
      default:
        return ['#6b7280', '#4b5563'];
    }
  };

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseAnimation.value }],
  }));

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <LinearGradient
          colors={["#0f766e", "#1db584", "#14b8a6"]}
          style={styles.loadingGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Animated.View style={pulseStyle}>
            <Ionicons name="heart" size={80} color="#fff" />
          </Animated.View>
          <Text style={styles.loadingText}>Finding your matches...</Text>
        </LinearGradient>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Hero Header with Gradient */}
      <LinearGradient
        colors={["#0f766e", "#1db584", "#14b8a6"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.heroSection}
      >
        <Animated.View entering={FadeInDown.duration(600)} style={styles.header}>
          <View style={styles.headerTop}>
            <View style={styles.headerTextContainer}>
              <Text style={styles.title}>Matches </Text>
              <Text style={styles.subtitle}>Connect with your travel companions</Text>
            </View>
            <TouchableOpacity
              style={styles.notificationButton}
              onPress={() => {
                if (Platform.OS !== 'web') {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }
              }}
            >
              <Ionicons name="notifications-outline" size={24} color="#fff" />
              {matches.filter((m) => m.unreadCount > 0).length > 0 && (
                <View style={styles.notificationDot} />
              )}
            </TouchableOpacity>
          </View>

          {/* Stats Row */}
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{matches.length}</Text>
              <Text style={styles.statLabel}>Matches</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>
                {matches.filter((m) => m.status === 'new').length}
              </Text>
              <Text style={styles.statLabel}>New</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>
                {matches.filter((m) => m.unreadCount > 0).length}
              </Text>
              <Text style={styles.statLabel}>Unread</Text>
            </View>
          </View>
        </Animated.View>

        {/* Decorative Elements */}
        <View style={styles.decorativeElements}>
          <View style={styles.floatingHeart1} />
          <View style={styles.floatingHeart2} />
        </View>
      </LinearGradient>

      {/* Modern Tabs with Glassmorphism */}
      <Animated.View entering={FadeInDown.duration(600).delay(200)} style={styles.tabsContainer}>
        <BlurView intensity={80} tint="light" style={styles.tabsBlur}>
          <View style={styles.tabs}>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'matches' && styles.activeTab]}
              onPress={() => handleTabChange('matches')}
              activeOpacity={0.7}
            >
              {activeTab === 'matches' && (
                <LinearGradient
                  colors={["#0f766e", "#1db584", "#14b8a6"]}
                  style={styles.activeTabGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                />
              )}
              <Ionicons
                name="heart"
                size={18}
                color={activeTab === 'matches' ? '#fff' : '#6b7280'}
                style={styles.tabIcon}
              />
              <Text style={[styles.tabText, activeTab === 'matches' && styles.activeTabText]}>
                Matches ({matches.length})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'likes' && styles.activeTab]}
              onPress={() => handleTabChange('likes')}
              activeOpacity={0.7}
            >
              {activeTab === 'likes' && (
                <LinearGradient
                  colors={["#0f766e", "#1db584", "#14b8a6"]}
                  style={styles.activeTabGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                />
              )}
              <Ionicons
                name="flame"
                size={18}
                color={activeTab === 'likes' ? '#fff' : '#6b7280'}
                style={styles.tabIcon}
              />
              <Text style={[styles.tabText, activeTab === 'likes' && styles.activeTabText]}>
                Likes (0)
              </Text>
            </TouchableOpacity>
          </View>
        </BlurView>
      </Animated.View>

      {/* Content */}
      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#ef4444"
            colors={['#ef4444']}
          />
        }
      >
        {activeTab === 'matches' && (
          <View style={styles.matchesList}>
            {matches.length === 0 ? (
              <Animated.View entering={FadeInUp.duration(600).delay(400)}>
                <View style={styles.emptyCard}>
                  <LinearGradient
                    colors={['rgba(239, 68, 68, 0.1)', 'rgba(220, 38, 38, 0.05)']}
                    style={styles.emptyGradient}
                  >
                    <View style={styles.emptyIconContainer}>
                      <LinearGradient
                        colors={['#ef4444', '#dc2626']}
                        style={styles.emptyIconGradient}
                      >
                        <Ionicons name="heart-outline" size={48} color="#fff" />
                      </LinearGradient>
                    </View>
                    <Text style={styles.emptyTitle}>No matches yet</Text>
                    <Text style={styles.emptyText}>
                      Start swiping to find your travel companions!
                    </Text>
                    <TouchableOpacity
                      style={styles.discoverButtonContainer}
                      onPress={() => {
                        if (Platform.OS !== 'web') {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                        }
                        router.push('/(tabs)/discover');
                      }}
                      activeOpacity={0.9}
                    >
                      <LinearGradient
                        colors={['#ef4444', '#dc2626']}
                        style={styles.discoverButton}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                      >
                        <Ionicons name="compass" size={20} color="#fff" />
                        <Text style={styles.discoverButtonText}>Start Discovering</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </LinearGradient>
                </View>
              </Animated.View>
            ) : (
              matches.map((match, index) => (
                <ModernMatchCard
                  key={match.id}
                  match={match}
                  delay={400 + index * 100}
                  formatTime={formatTime}
                  getStatusColor={getStatusColor}
                />
              ))
            )}
          </View>
        )}

        {activeTab === 'likes' && (
          <Animated.View entering={FadeInUp.duration(600).delay(400)}>
            <View style={styles.emptyCard}>
              <LinearGradient
                colors={['rgba(239, 68, 68, 0.1)', 'rgba(220, 38, 38, 0.05)']}
                style={styles.emptyGradient}
              >
                <View style={styles.emptyIconContainer}>
                  <LinearGradient colors={['#f59e0b', '#d97706']} style={styles.emptyIconGradient}>
                    <Ionicons name="flame" size={48} color="#fff" />
                  </LinearGradient>
                </View>
                <Text style={styles.emptyTitle}>Coming Soon</Text>
                <Text style={styles.emptyText}>People who like you will appear here</Text>
              </LinearGradient>
            </View>
          </Animated.View>
        )}
      </ScrollView>
    </View>
  );
}

// Modern Match Card Component
function ModernMatchCard({
  match,
  delay,
  formatTime,
  getStatusColor,
}: {
  match: Match;
  delay: number;
  formatTime: (timestamp: string) => string;
  getStatusColor: (status: string) => string[];
}) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  const handlePress = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    router.push(`/chat/${match.user.id}`);
  };

  return (
    <Animated.View entering={FadeInUp.duration(600).delay(delay)}>
      <TouchableOpacity
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.9}
      >
        <Animated.View style={[styles.modernMatchCard, animatedStyle]}>
          <View style={styles.matchCardContent}>
            {/* Avatar with Status Ring */}
            <View style={styles.avatarContainer}>
              {match.status === 'new' && (
                <LinearGradient
                  colors={['#10b981', '#059669']}
                  style={styles.statusRing}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                />
              )}
              <Image
                source={{ uri: match.user.photos[0] || 'https://via.placeholder.com/64' }}
                style={styles.matchAvatar}
              />
              {match.unreadCount > 0 && (
                <View style={styles.unreadBadgeContainer}>
                  <LinearGradient colors={['#ef4444', '#dc2626']} style={styles.unreadBadge}>
                    <Text style={styles.unreadCount}>{match.unreadCount}</Text>
                  </LinearGradient>
                </View>
              )}
            </View>

            {/* Match Info */}
            <View style={styles.matchInfo}>
              <View style={styles.matchHeader}>
                <Text style={styles.matchName} numberOfLines={1}>
                  {match.user.name}
                </Text>
                {match.user.isVerified && (
                  <View style={styles.verifiedBadge}>
                    <LinearGradient
                      colors={['#3b82f6', '#2563eb']}
                      style={styles.verifiedGradient}
                    >
                      <Ionicons name="checkmark-circle" size={16} color="#fff" />
                    </LinearGradient>
                  </View>
                )}
              </View>

              {/* Status Pill */}
              {match.status === 'new' && (
                <View style={styles.statusPillContainer}>
                  <LinearGradient
                    colors={getStatusColor(match.status)}
                    style={styles.statusPill}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <Ionicons name="sparkles" size={10} color="#fff" />
                    <Text style={styles.statusPillText}>New Match!</Text>
                  </LinearGradient>
                </View>
              )}

              {match.user.currentTrip && (
                <View style={styles.matchDetails}>
                  <View style={styles.locationBadge}>
                    <Ionicons name="location" size={12} color="#ef4444" />
                    <Text style={styles.matchDetailText} numberOfLines={1}>
                      {match.user.currentTrip.destination}
                    </Text>
                  </View>
                </View>
              )}

              {match.lastMessage ? (
                <Text
                  style={[
                    styles.lastMessage,
                    !match.lastMessage.isRead && styles.unreadMessage,
                  ]}
                  numberOfLines={2}
                >
                  {match.lastMessage.content}
                </Text>
              ) : (
                <View style={styles.noMessageContainer}>
                  <Text style={styles.noMessage}>Say hi! 👋</Text>
                </View>
              )}
            </View>

            {/* Right Side */}
            <View style={styles.matchRight}>
              {match.lastMessage && (
                <Text style={styles.timestamp}>{formatTime(match.lastMessage.timestamp)}</Text>
              )}
              <View style={styles.chevronContainer}>
                <LinearGradient
                  colors={['rgba(239, 68, 68, 0.1)', 'rgba(220, 38, 38, 0.1)']}
                  style={styles.chevronGradient}
                >
                  <Ionicons name="chevron-forward" size={18} color="#ef4444" />
                </LinearGradient>
              </View>
            </View>
          </View>
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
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
  loadingText: {
    marginTop: 24,
    fontSize: 18,
    color: '#fff',
    fontWeight: '600',
  },
  heroSection: {
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 20,
    position: 'relative',
    overflow: 'hidden',
  },
  header: {
    zIndex: 10,
  },
  headerTop: {
    flexDirection: 'row',
    paddingLeft: 14,
    paddingRight: 14,
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  headerTextContainer: {
    flex: 1,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 4,
    fontWeight: '500',
  },
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  notificationDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10b981',
    borderWidth: 2,
    borderColor: '#fff',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '800',
    color: '#fff',
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 4,
    fontWeight: '600',
  },
  decorativeElements: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: '100%',
    height: '100%',
  },
  floatingHeart1: {
    position: 'absolute',
    bottom: 40,
    right: 30,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  floatingHeart2: {
    position: 'absolute',
    top: 80,
    right: 80,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
  },
  tabsContainer: {
    marginTop: -20,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  tabsBlur: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    padding: 6,
    gap: 8,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  activeTab: {
    shadowColor: '#ef4444',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  activeTabGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  tabIcon: {
    marginRight: 6,
    zIndex: 1,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#6b7280',
    zIndex: 1,
  },
  activeTabText: {
    color: '#fff',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 120,
  },
  matchesList: {
    padding: 20,
  },
  modernMatchCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    overflow: 'hidden',
  },
  matchCardContent: {
    flexDirection: 'row',
    padding: 16,
    alignItems: 'center',
  },
  avatarContainer: {
    position: 'relative',
  },
  statusRing: {
    position: 'absolute',
    top: -4,
    left: -4,
    right: -4,
    bottom: -4,
    borderRadius: 38,
  },
  matchAvatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 3,
    borderColor: '#fff',
  },
  unreadBadgeContainer: {
    position: 'absolute',
    top: -6,
    right: -6,
  },
  unreadBadge: {
    minWidth: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
    paddingHorizontal: 6,
  },
  unreadCount: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '800',
  },
  matchInfo: {
    flex: 1,
    marginLeft: 14,
  },
  matchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  matchName: {
    fontSize: 17,
    fontWeight: '800',
    color: '#111827',
    flex: 1,
    letterSpacing: -0.3,
  },
  verifiedBadge: {
    marginLeft: 4,
  },
  verifiedGradient: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusPillContainer: {
    marginBottom: 6,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 0.3,
  },
  matchDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  locationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  matchDetailText: {
    fontSize: 12,
    color: '#ef4444',
    fontWeight: '600',
  },
  lastMessage: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
  },
  unreadMessage: {
    fontWeight: '600',
    color: '#111827',
  },
  noMessageContainer: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  noMessage: {
    fontSize: 13,
    color: '#10b981',
    fontWeight: '700',
  },
  matchRight: {
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginLeft: 12,
    gap: 8,
  },
  timestamp: {
    fontSize: 11,
    color: '#9ca3af',
    fontWeight: '600',
  },
  chevronContainer: {
    overflow: 'hidden',
    borderRadius: 12,
  },
  chevronGradient: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyCard: {
    marginHorizontal: 20,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 6,
  },
  emptyGradient: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#fff',
  },
  emptyIconContainer: {
    marginBottom: 20,
    shadowColor: '#ef4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  emptyIconGradient: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  emptyText: {
    fontSize: 15,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 28,
    lineHeight: 22,
    fontWeight: '500',
  },
  discoverButtonContainer: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#ef4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  discoverButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 28,
    paddingVertical: 16,
    gap: 10,
  },
  discoverButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
});