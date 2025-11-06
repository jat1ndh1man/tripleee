import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Animated, {
  FadeIn,
  FadeOut,
  ZoomIn,
  ZoomOut,
  SlideInDown,
  SlideOutDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withRepeat,
  withSequence,
} from 'react-native-reanimated';
import { SwipeCard } from '../../components/SwipeCard';
import { FilterModal } from '../../components/FilterModal';
import { Card } from '../../components/ui/Card';
import { matchService } from '../../lib/services/matchService';
import { User } from '../../lib/types';
import { BlurView } from 'expo-blur';

const { width } = Dimensions.get('window');

export default function DiscoverScreen() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    sameHotel: false,
    sameCity: true,
    maxDistance: null as number | null,
  });
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isMatch, setIsMatch] = useState(false);
  const [matchedUser, setMatchedUser] = useState<any>(null);

  const heartScale = useSharedValue(1);
  const filterButtonScale = useSharedValue(1);

  useEffect(() => {
    fetchMatches();
  }, [filters.sameHotel, filters.maxDistance]);

  useEffect(() => {
    // Pulse animation for filter button when filters are active
    if (filters.sameHotel || filters.maxDistance) {
      filterButtonScale.value = withRepeat(
        withSequence(
          withSpring(1.1),
          withSpring(1)
        ),
        -1,
        false
      );
    } else {
      filterButtonScale.value = withSpring(1);
    }
  }, [filters]);

  const fetchMatches = async () => {
    try {
      setLoading(true);
      const matchesData = await matchService.getDiscoverMatches({
        sameHotel: filters.sameHotel,
        maxDistance: filters.maxDistance || undefined,
      });
      setMatches(matchesData);
    } catch (error: any) {
      console.error('Failed to fetch matches:', error);
      Alert.alert('Error', error.message || 'Failed to load matches');
    } finally {
      setLoading(false);
    }
  };

  const handleSwipe = async (direction: 'left' | 'right') => {
    const currentMatch = matches[currentIndex];
    if (!currentMatch) return;

    // Haptic feedback
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(
        direction === 'right' 
          ? Haptics.ImpactFeedbackStyle.Medium 
          : Haptics.ImpactFeedbackStyle.Light
      );
    }

    try {
      const result = await matchService.swipeUser(
        currentMatch.matched_user_id,
        direction === 'right' ? 'like' : 'pass'
      );

      if (result.isMatch) {
        // Success haptic for match
        if (Platform.OS !== 'web') {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
        
        setIsMatch(true);
        setMatchedUser(currentMatch);
        
        // Auto-dismiss after 4 seconds
        setTimeout(() => {
          setIsMatch(false);
          setMatchedUser(null);
        }, 4000);
      }

      setCurrentIndex((prev) => prev + 1);
    } catch (error: any) {
      console.error('Failed to swipe:', error);
      Alert.alert('Error', error.message || 'Failed to record swipe');
    }
  };

  const handleFilterPress = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setShowFilters(true);
  };

  const handleActionPress = (direction: 'left' | 'right') => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    handleSwipe(direction);
  };

  const filterButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: filterButtonScale.value }],
  }));

  const currentUser = matches[currentIndex];
  const hasActiveFilters = filters.sameHotel || filters.maxDistance;

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <LinearGradient
          colors={['#0f766e', '#1db584', '#14b8a6']}
          style={styles.loadingGradient}
        >
          <Animated.View entering={ZoomIn.duration(600)}>
            <View style={styles.loadingIconContainer}>
              <Ionicons name="airplane" size={48} color="#fff" />
            </View>
          </Animated.View>
          <ActivityIndicator size="large" color="#fff" style={styles.loader} />
          <Text style={styles.loadingText}>Finding your travel buddies...</Text>
          <Text style={styles.loadingSubtext}>✨ Matching based on your preferences</Text>
        </LinearGradient>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Animated Background */}
      <LinearGradient
        colors={['#f5f7fa', '#e5e7eb', '#f5f7fa']}
        style={styles.backgroundGradient}
      />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.title}>Discover</Text>
            <Text style={styles.subtitle}>
              {matches.length - currentIndex} travelers nearby
            </Text>
          </View>
          <Animated.View style={filterButtonStyle}>
            <TouchableOpacity
              style={[styles.filterButton, hasActiveFilters && styles.filterButtonActive]}
              onPress={handleFilterPress}
              activeOpacity={0.8}
            >
              {hasActiveFilters && (
                <View style={styles.filterBadge}>
                  <Text style={styles.filterBadgeText}>
                    {(filters.sameHotel ? 1 : 0) + (filters.maxDistance ? 1 : 0)}
                  </Text>
                </View>
              )}
              <Ionicons 
                name="options-outline" 
                size={24} 
                color={hasActiveFilters ? '#fff' : '#111827'} 
              />
            </TouchableOpacity>
          </Animated.View>
        </View>

        {/* Active Filters */}
        {hasActiveFilters && (
          <Animated.View 
            entering={SlideInDown.duration(400)} 
            exiting={SlideOutDown.duration(400)}
            style={styles.activeFiltersContainer}
          >
            <BlurView intensity={80} tint="light" style={styles.activeFiltersBlur}>
              <View style={styles.activeFilters}>
                {filters.sameHotel && (
                  <View style={styles.filterChip}>
                    <Ionicons name="business" size={12} color="#1db584" />
                    <Text style={styles.filterChipText}>Same Hotel</Text>
                  </View>
                )}
                {filters.maxDistance && (
                  <View style={styles.filterChip}>
                    <Ionicons name="location" size={12} color="#3b82f6" />
                    <Text style={styles.filterChipText}>Within {filters.maxDistance}km</Text>
                  </View>
                )}
              </View>
            </BlurView>
          </Animated.View>
        )}
      </View>

      {/* Swipe Area */}
      <View style={styles.swipeArea}>
        {currentUser ? (
          <Animated.View entering={FadeIn.duration(400)} exiting={FadeOut.duration(400)}>
            <SwipeCard
              user={{
                id: currentUser.matched_user_id,
                name: currentUser.user_name,
                age: currentUser.user_age,
                bio: currentUser.user_bio,
                photos: currentUser.profile_photos || ['https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400'],
                interests: currentUser.interests || [],
                travelStyle: currentUser.travel_styles || [],
                currentTrip: {
                  destination: currentUser.hotel_city,
                  hotel: currentUser.hotel_name,
                  startDate: currentUser.check_in_date,
                  endDate: currentUser.check_out_date,
                },
                isVerified: true,
                compatibilityScore: currentUser.compatibility_score,
                overlapDays: currentUser.overlap_days,
                sameHotel: currentUser.same_hotel,
                commonInterests: currentUser.common_interests || [],
              }}
              onSwipe={handleSwipe}
            />

           
          </Animated.View>
        ) : (
          <Animated.View entering={ZoomIn.duration(600)} exiting={ZoomOut.duration(400)}>
            <Card style={styles.emptyCard}>
              <View style={styles.emptyIconContainer}>
                <LinearGradient
                  colors={['#e0f2fe', '#bae6fd']}
                  style={styles.emptyIconGradient}
                >
                  <Ionicons name="search" size={48} color="#0284c7" />
                </LinearGradient>
              </View>
              <Text style={styles.emptyTitle}>No More Travelers</Text>
              <Text style={styles.emptyText}>
                You've explored all available travel buddies in your area. Try adjusting your
                filters or check back later for new matches!
              </Text>
              <TouchableOpacity
                style={styles.resetButton}
                onPress={() => {
                  if (Platform.OS !== 'web') {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  }
                  setCurrentIndex(0);
                  fetchMatches();
                }}
                activeOpacity={0.9}
              >
                <LinearGradient
                  colors={['#1db584', '#16a085']}
                  style={styles.resetButtonGradient}
                >
                  <Ionicons name="refresh" size={20} color="#fff" />
                  <Text style={styles.resetButtonText}>Refresh Matches</Text>
                </LinearGradient>
              </TouchableOpacity>
            </Card>
          </Animated.View>
        )}
      </View>

      {/* Enhanced Match Modal */}
      {isMatch && matchedUser && (
        <Animated.View 
          entering={ZoomIn.duration(600)} 
          exiting={ZoomOut.duration(400)}
          style={styles.matchModal}
        >
          <BlurView intensity={100} tint="dark" style={styles.matchBlur}>
            <TouchableOpacity 
              style={styles.matchOverlay} 
              activeOpacity={1}
              onPress={() => {
                setIsMatch(false);
                setMatchedUser(null);
              }}
            >
              <Animated.View entering={ZoomIn.delay(200).springify()}>
                <View style={styles.matchContent}>
                  <LinearGradient
                    colors={['#1db584', '#16a085', '#0d8659']}
                    style={styles.matchGradient}
                  >
                    {/* Celebration Animation */}
                    <View style={styles.celebrationContainer}>
                      <Text style={styles.celebrationEmoji}>🎉</Text>
                      <Text style={styles.celebrationEmoji2}>✨</Text>
                      <Text style={styles.celebrationEmoji3}>🌟</Text>
                    </View>

                    <View style={styles.matchIconContainer}>
                      <View style={styles.matchIcon}>
                        <Ionicons name="heart" size={48} color="#fff" />
                      </View>
                    </View>

                    <Text style={styles.matchTitle}>It's a Match! 🎊</Text>
                    <Text style={styles.matchText}>
                      You and <Text style={styles.matchName}>{matchedUser.user_name}</Text> both
                      swiped right!
                    </Text>

                    <View style={styles.matchActions}>
                      <TouchableOpacity
                        style={styles.sendMessageButton}
                        onPress={() => {
                          if (Platform.OS !== 'web') {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                          }
                          setIsMatch(false);
                          setMatchedUser(null);
                          // Navigate to chat
                        }}
                        activeOpacity={0.9}
                      >
                        <View style={styles.sendMessageGradient}>
                          <Ionicons name="chatbubble" size={20} color="#1db584" />
                          <Text style={styles.sendMessageText}>Send Message</Text>
                        </View>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.keepSwipingButton}
                        onPress={() => {
                          setIsMatch(false);
                          setMatchedUser(null);
                        }}
                        activeOpacity={0.8}
                      >
                        <Text style={styles.keepSwipingText}>Keep Swiping</Text>
                      </TouchableOpacity>
                    </View>
                  </LinearGradient>
                </View>
              </Animated.View>
            </TouchableOpacity>
          </BlurView>
        </Animated.View>
      )}

      {/* Filter Modal */}
      <FilterModal
        visible={showFilters}
        onClose={() => setShowFilters(false)}
        filters={filters}
        onApplyFilters={(newFilters) => {
          setFilters(newFilters);
          setCurrentIndex(0);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fa',
  },
  backgroundGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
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
  loadingSubtext: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 8,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: 'transparent',
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#111827',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
    marginTop: 4,
  },
  filterButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    position: 'relative',
  },
  filterButtonActive: {
    backgroundColor: '#1db584',
  },
  filterBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#ef4444',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  filterBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  activeFiltersContainer: {
    marginTop: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  activeFiltersBlur: {
    borderRadius: 16,
  },
  activeFilters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    padding: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
  },
  swipeArea: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20,
    marginTop: 24,
  },
  actionButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  actionButtonGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  superLikeButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  superLikeGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyCard: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#fff',
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
    maxWidth: width - 32,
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
    fontSize: 24,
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
    marginBottom: 32,
  },
  resetButton: {
    borderRadius: 16,
    shadowColor: '#1db584',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  resetButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 16,
    gap: 8,
  },
  resetButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  matchModal: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  matchBlur: {
    flex: 1,
  },
  matchOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  matchContent: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 32,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
  },
  matchGradient: {
    padding: 32,
    alignItems: 'center',
  },
  celebrationContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  celebrationEmoji: {
    position: 'absolute',
    top: 20,
    left: 30,
    fontSize: 48,
  },
  celebrationEmoji2: {
    position: 'absolute',
    top: 40,
    right: 40,
    fontSize: 32,
  },
  celebrationEmoji3: {
    position: 'absolute',
    bottom: 60,
    left: 50,
    fontSize: 24,
  },
  matchIconContainer: {
    marginBottom: 24,
  },
  matchIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  matchTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  matchText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.95)',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  matchName: {
    fontWeight: '700',
  },
  matchActions: {
    width: '100%',
    gap: 12,
  },
  sendMessageButton: {
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sendMessageGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    backgroundColor: '#fff',
    gap: 8,
  },
  sendMessageText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1db584',
  },
  keepSwipingButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  keepSwipingText: {
    fontSize: 15,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.9)',
  },
});