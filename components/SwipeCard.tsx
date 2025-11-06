import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Dimensions,
  TouchableOpacity,
  ScrollView,
  Platform,
  Modal,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  interpolate,
  runOnJS,
  withTiming,
  Extrapolate,
  FadeIn,
  FadeInDown,
  ZoomIn,
} from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { User } from '../lib/types';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.25;
const CARD_HEIGHT = SCREEN_HEIGHT * 0.7;

interface SwipeCardProps {
  user: User;
  onSwipe: (direction: 'left' | 'right') => void;
}

export function SwipeCard({ user, onSwipe }: SwipeCardProps) {
  const [showDetails, setShowDetails] = useState(false);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [expandedView, setExpandedView] = useState(false);
  
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const scale = useSharedValue(1);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);

  const photos = user.photos && user.photos.length > 0 
    ? user.photos 
    : ['https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400'];

  const panGesture = Gesture.Pan()
    .onStart(() => {
      startX.value = translateX.value;
      startY.value = translateY.value;
      scale.value = withSpring(0.98);
    })
    .onUpdate((event) => {
      translateX.value = startX.value + event.translationX;
      translateY.value = startY.value + event.translationY * 0.5;
    })
    .onEnd((event) => {
      if (Math.abs(translateX.value) > SWIPE_THRESHOLD) {
        const direction = translateX.value > 0 ? 'right' : 'left';
        
        // Haptic feedback
        if (Platform.OS !== 'web') {
          runOnJS(Haptics.impactAsync)(
            direction === 'right' 
              ? Haptics.ImpactFeedbackStyle.Medium 
              : Haptics.ImpactFeedbackStyle.Light
          );
        }
        
        translateX.value = withSpring(
          translateX.value > 0 ? SCREEN_WIDTH + 100 : -SCREEN_WIDTH - 100,
          { damping: 15 }
        );
        translateY.value = withSpring(event.velocityY * 0.5);
        scale.value = withSpring(0.9);
        
        runOnJS(onSwipe)(direction);
      } else {
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
        scale.value = withSpring(1);
      }
    });

  const tapGesture = Gesture.Tap()
    .onEnd(() => {
      if (Platform.OS !== 'web') {
        runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
      }
      runOnJS(setExpandedView)(true);
    });

  const composedGesture = Gesture.Race(panGesture, tapGesture);

  const animatedStyle = useAnimatedStyle(() => {
    const rotate = interpolate(
      translateX.value,
      [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
      [-15, 0, 15],
      Extrapolate.CLAMP
    );

    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotate}deg` },
        { scale: scale.value },
      ],
    };
  });

  const likeOpacityStyle = useAnimatedStyle(() => {
    return {
      opacity: interpolate(
        translateX.value,
        [0, SWIPE_THRESHOLD],
        [0, 1],
        Extrapolate.CLAMP
      ),
    };
  });

  const nopeOpacityStyle = useAnimatedStyle(() => {
    return {
      opacity: interpolate(
        translateX.value,
        [-SWIPE_THRESHOLD, 0],
        [1, 0],
        Extrapolate.CLAMP
      ),
    };
  });

  const handlePhotoTap = (side: 'left' | 'right') => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    if (side === 'right' && currentPhotoIndex < photos.length - 1) {
      setCurrentPhotoIndex(currentPhotoIndex + 1);
    } else if (side === 'left' && currentPhotoIndex > 0) {
      setCurrentPhotoIndex(currentPhotoIndex - 1);
    }
  };

  return (
    <GestureHandlerRootView style={styles.container}>
      <GestureDetector gesture={composedGesture}>
        <Animated.View style={[styles.card, animatedStyle]}>
          {/* Like/Nope Labels */}
          <Animated.View style={[styles.likeLabel, likeOpacityStyle]}>
            <LinearGradient
              colors={['#10b981', '#059669']}
              style={styles.labelGradient}
            >
              <Ionicons name="heart" size={32} color="#fff" />
              <Text style={styles.labelText}>LIKE</Text>
            </LinearGradient>
          </Animated.View>

          <Animated.View style={[styles.nopeLabel, nopeOpacityStyle]}>
            <LinearGradient
              colors={['#ef4444', '#dc2626']}
              style={styles.labelGradient}
            >
              <Ionicons name="close" size={32} color="#fff" />
              <Text style={styles.labelText}>NOPE</Text>
            </LinearGradient>
          </Animated.View>

          {/* Photo with tap zones */}
          <View style={styles.photoContainer}>
            <Image
              source={{ uri: photos[currentPhotoIndex] }}
              style={styles.cardImage}
              resizeMode="cover"
            />

            {/* Photo Navigation Zones */}
            <View style={styles.tapZones}>
              <TouchableOpacity
                style={styles.tapZoneLeft}
                onPress={() => handlePhotoTap('left')}
                activeOpacity={1}
              />
              <TouchableOpacity
                style={styles.tapZoneRight}
                onPress={() => handlePhotoTap('right')}
                activeOpacity={1}
              />
            </View>

            {/* Photo Indicators */}
            {photos.length > 1 && (
              <View style={styles.photoIndicators}>
                {photos.map((_, index) => (
                  <View
                    key={index}
                    style={[
                      styles.photoIndicator,
                      index === currentPhotoIndex && styles.photoIndicatorActive,
                    ]}
                  />
                ))}
              </View>
            )}

            {/* Gradient Overlay */}
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.3)', 'rgba(0,0,0,0.9)']}
              style={styles.gradientOverlay}
            />
          </View>

          {/* Card Info */}
          <View style={styles.cardInfo}>
            <View style={styles.cardHeader}>
              <View style={styles.nameContainer}>
                <Text style={styles.name}>
                  {user.name}, {user.age}
                </Text>
                {user.isVerified && (
                  <View style={styles.verifiedBadge}>
                    <LinearGradient
                      colors={['#10b981', '#059669']}
                      style={styles.verifiedGradient}
                    >
                      <Ionicons name="checkmark" size={16} color="#fff" />
                    </LinearGradient>
                  </View>
                )}
              </View>
              <TouchableOpacity
                style={styles.infoButton}
                onPress={() => {
                  if (Platform.OS !== 'web') {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }
                  setShowDetails(!showDetails);
                }}
                activeOpacity={0.8}
              >
                <BlurView intensity={20} tint="dark" style={styles.infoButtonBlur}>
                  <Ionicons
                    name={showDetails ? 'chevron-down' : 'information-circle'}
                    size={24}
                    color="#fff"
                  />
                </BlurView>
              </TouchableOpacity>
            </View>

            {/* Trip Info */}
            {user.currentTrip && (
              <View style={styles.tripInfoContainer}>
                <BlurView intensity={30} tint="dark" style={styles.tripInfoBlur}>
                  <View style={styles.tripInfo}>
                    <Ionicons name="location" size={16} color="#fff" />
                    <Text style={styles.tripText} numberOfLines={1}>
                      {user.currentTrip.destination}
                    </Text>
                    {user.sameHotel && (
                      <View style={styles.sameHotelBadge}>
                        <Ionicons name="business" size={12} color="#10b981" />
                        <Text style={styles.sameHotelText}>Same Hotel</Text>
                      </View>
                    )}
                  </View>
                </BlurView>
              </View>
            )}

            {/* Compatibility & Overlap */}
            {(user.compatibilityScore || user.overlapDays) && (
              <View style={styles.statsContainer}>
                {user.compatibilityScore && (
                  <BlurView intensity={30} tint="dark" style={styles.statBadgeBlur}>
                    <View style={styles.statBadge}>
                      <LinearGradient
                        colors={['rgba(16, 185, 129, 0.8)', 'rgba(5, 150, 105, 0.8)']}
                        style={styles.statGradient}
                      >
                        <Ionicons name="heart" size={14} color="#fff" />
                        <Text style={styles.statText}>{user.compatibilityScore}% Match</Text>
                      </LinearGradient>
                    </View>
                  </BlurView>
                )}
                {user.overlapDays && user.overlapDays > 0 && (
                  <BlurView intensity={30} tint="dark" style={styles.statBadgeBlur}>
                    <View style={styles.statBadge}>
                      <LinearGradient
                        colors={['rgba(59, 130, 246, 0.8)', 'rgba(37, 99, 235, 0.8)']}
                        style={styles.statGradient}
                      >
                        <Ionicons name="calendar" size={14} color="#fff" />
                        <Text style={styles.statText}>{user.overlapDays} days overlap</Text>
                      </LinearGradient>
                    </View>
                  </BlurView>
                )}
              </View>
            )}

            {/* Expanded Details */}
            {showDetails && (
              <BlurView intensity={80} tint="dark" style={styles.detailsBlur}>
                <ScrollView 
                  style={styles.detailsContainer}
                  showsVerticalScrollIndicator={false}
                >
                  {user.bio && (
                    <View style={styles.detailSection}>
                      <View style={styles.sectionHeader}>
                        <Ionicons name="person-outline" size={18} color="#fff" />
                        <Text style={styles.sectionTitle}>About</Text>
                      </View>
                      <Text style={styles.bioText}>{user.bio}</Text>
                    </View>
                  )}

                  {user.commonInterests && user.commonInterests.length > 0 && (
                    <View style={styles.detailSection}>
                      <View style={styles.sectionHeader}>
                        <Ionicons name="star" size={18} color="#10b981" />
                        <Text style={[styles.sectionTitle, { color: '#10b981' }]}>
                          Common Interests ({user.commonInterests.length})
                        </Text>
                      </View>
                      <View style={styles.badgeContainer}>
                        {user.commonInterests.map((interest, idx) => (
                          <View key={idx} style={styles.commonInterestBadge}>
                            <LinearGradient
                              colors={['rgba(16, 185, 129, 0.3)', 'rgba(5, 150, 105, 0.3)']}
                              style={styles.interestBadgeGradient}
                            >
                              <Text style={styles.commonInterestText}>{interest}</Text>
                            </LinearGradient>
                          </View>
                        ))}
                      </View>
                    </View>
                  )}

                  {user.interests && user.interests.length > 0 && (
                    <View style={styles.detailSection}>
                      <View style={styles.sectionHeader}>
                        <Ionicons name="heart-outline" size={18} color="#fff" />
                        <Text style={styles.sectionTitle}>Interests</Text>
                      </View>
                      <View style={styles.badgeContainer}>
                        {user.interests.map((interest, idx) => (
                          <View key={idx} style={styles.interestBadge}>
                            <Text style={styles.interestText}>{interest}</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  )}

                  {user.travelStyle && user.travelStyle.length > 0 && (
                    <View style={styles.detailSection}>
                      <View style={styles.sectionHeader}>
                        <Ionicons name="airplane-outline" size={18} color="#fff" />
                        <Text style={styles.sectionTitle}>Travel Style</Text>
                      </View>
                      <View style={styles.badgeContainer}>
                        {user.travelStyle.map((style, idx) => (
                          <View key={idx} style={styles.styleBadge}>
                            <LinearGradient
                              colors={['rgba(139, 92, 246, 0.3)', 'rgba(124, 58, 237, 0.3)']}
                              style={styles.interestBadgeGradient}
                            >
                              <Text style={styles.styleText}>{style}</Text>
                            </LinearGradient>
                          </View>
                        ))}
                      </View>
                    </View>
                  )}

                  {user.currentTrip && (
                    <View style={styles.detailSection}>
                      <View style={styles.sectionHeader}>
                        <Ionicons name="map-outline" size={18} color="#fff" />
                        <Text style={styles.sectionTitle}>Trip Details</Text>
                      </View>
                      <View style={styles.tripDetails}>
                        <View style={styles.tripDetailItem}>
                          <Ionicons name="calendar-outline" size={16} color="#9ca3af" />
                          <Text style={styles.tripDetailText}>
                            {new Date(user.currentTrip.startDate).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                            })}{' '}
                            -{' '}
                            {new Date(user.currentTrip.endDate).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                            })}
                          </Text>
                        </View>
                        <View style={styles.tripDetailItem}>
                          <Ionicons name="business-outline" size={16} color="#9ca3af" />
                          <Text style={styles.tripDetailText}>{user.currentTrip.hotel}</Text>
                        </View>
                      </View>
                    </View>
                  )}
                </ScrollView>
              </BlurView>
            )}
          </View>
        </Animated.View>
      </GestureDetector>

      {/* Expanded Detail View Modal */}
      <Modal
        visible={expandedView}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setExpandedView(false)}
      >
        <View style={styles.expandedContainer}>
          <StatusBar barStyle="light-content" />
          
          {/* Photo Carousel Section */}
          <View style={styles.expandedPhotoSection}>
            <Image
              source={{ uri: photos[currentPhotoIndex] }}
              style={styles.expandedPhoto}
              resizeMode="cover"
            />

            {/* Photo Navigation */}
            <View style={styles.expandedTapZones}>
              <TouchableOpacity
                style={styles.expandedTapZoneLeft}
                onPress={() => handlePhotoTap('left')}
                activeOpacity={1}
              />
              <TouchableOpacity
                style={styles.expandedTapZoneRight}
                onPress={() => handlePhotoTap('right')}
                activeOpacity={1}
              />
            </View>

            {/* Photo Indicators */}
            {photos.length > 1 && (
              <View style={styles.expandedPhotoIndicators}>
                {photos.map((_, index) => (
                  <View
                    key={index}
                    style={[
                      styles.expandedPhotoIndicator,
                      index === currentPhotoIndex && styles.expandedPhotoIndicatorActive,
                    ]}
                  />
                ))}
              </View>
            )}

            {/* Close Button */}
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => {
                if (Platform.OS !== 'web') {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }
                setExpandedView(false);
              }}
              activeOpacity={0.8}
            >
              <BlurView intensity={80} tint="dark" style={styles.closeButtonBlur}>
                <Ionicons name="close" size={28} color="#fff" />
              </BlurView>
            </TouchableOpacity>

            {/* Gradient Overlay */}
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.3)']}
              style={styles.expandedPhotoGradient}
            />
          </View>

          {/* Scrollable Content */}
          <ScrollView 
            style={styles.expandedContent}
            showsVerticalScrollIndicator={false}
            bounces={true}
          >
            {/* Header Info */}
            <View style={styles.expandedHeader}>
              <View style={styles.expandedNameRow}>
                <Text style={styles.expandedName}>
                  {user.name}, {user.age}
                </Text>
                {user.isVerified && (
                  <View style={styles.expandedVerifiedBadge}>
                    <LinearGradient
                      colors={['#10b981', '#059669']}
                      style={styles.expandedVerifiedGradient}
                    >
                      <Ionicons name="checkmark-circle" size={24} color="#fff" />
                    </LinearGradient>
                  </View>
                )}
              </View>

              {/* Trip Info */}
              {user.currentTrip && (
                <View style={styles.expandedTripCard}>
                  <LinearGradient
                    colors={['#3b82f6', '#2563eb']}
                    style={styles.expandedTripGradient}
                  >
                    <View style={styles.expandedTripHeader}>
                      <Ionicons name="airplane" size={20} color="#fff" />
                      <Text style={styles.expandedTripTitle}>Current Trip</Text>
                    </View>
                    <Text style={styles.expandedTripDestination}>
                      {user.currentTrip.destination}
                    </Text>
                    <View style={styles.expandedTripDetails}>
                      <View style={styles.expandedTripDetailRow}>
                        <Ionicons name="business" size={16} color="rgba(255,255,255,0.9)" />
                        <Text style={styles.expandedTripDetailText}>
                          {user.currentTrip.hotel}
                        </Text>
                      </View>
                      <View style={styles.expandedTripDetailRow}>
                        <Ionicons name="calendar" size={16} color="rgba(255,255,255,0.9)" />
                        <Text style={styles.expandedTripDetailText}>
                          {new Date(user.currentTrip.startDate).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}{' '}
                          -{' '}
                          {new Date(user.currentTrip.endDate).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </Text>
                      </View>
                    </View>
                    {user.sameHotel && (
                      <View style={styles.expandedSameHotelBadge}>
                        <Ionicons name="checkmark-circle" size={16} color="#10b981" />
                        <Text style={styles.expandedSameHotelText}>
                          You're staying at the same hotel!
                        </Text>
                      </View>
                    )}
                  </LinearGradient>
                </View>
              )}

              {/* Stats Row */}
              {(user.compatibilityScore || user.overlapDays) && (
                <View style={styles.expandedStatsRow}>
                  {user.compatibilityScore && (
                    <View style={styles.expandedStatCard}>
                      <LinearGradient
                        colors={['#10b981', '#059669']}
                        style={styles.expandedStatGradient}
                      >
                        <Ionicons name="heart" size={24} color="#fff" />
                        <Text style={styles.expandedStatValue}>
                          {user.compatibilityScore}%
                        </Text>
                        <Text style={styles.expandedStatLabel}>Match</Text>
                      </LinearGradient>
                    </View>
                  )}
                  {user.overlapDays && user.overlapDays > 0 && (
                    <View style={styles.expandedStatCard}>
                      <LinearGradient
                        colors={['#3b82f6', '#2563eb']}
                        style={styles.expandedStatGradient}
                      >
                        <Ionicons name="calendar" size={24} color="#fff" />
                        <Text style={styles.expandedStatValue}>{user.overlapDays}</Text>
                        <Text style={styles.expandedStatLabel}>Days Together</Text>
                      </LinearGradient>
                    </View>
                  )}
                </View>
              )}
            </View>

            {/* About Section */}
            {user.bio && (
              <View style={styles.expandedSection}>
                <View style={styles.expandedSectionHeader}>
                  <Ionicons name="person-outline" size={22} color="#1db584" />
                  <Text style={styles.expandedSectionTitle}>About</Text>
                </View>
                <Text style={styles.expandedBioText}>{user.bio}</Text>
              </View>
            )}

            {/* Common Interests */}
            {user.commonInterests && user.commonInterests.length > 0 && (
              <View style={styles.expandedSection}>
                <View style={styles.expandedSectionHeader}>
                  <Ionicons name="star" size={22} color="#10b981" />
                  <Text style={[styles.expandedSectionTitle, { color: '#10b981' }]}>
                    Common Interests ({user.commonInterests.length})
                  </Text>
                </View>
                <Text style={styles.expandedSectionDescription}>
                  You both enjoy these activities!
                </Text>
                <View style={styles.expandedBadgeContainer}>
                  {user.commonInterests.map((interest, idx) => (
                    <View key={idx} style={styles.expandedCommonBadge}>
                      <LinearGradient
                        colors={['#d1fae5', '#a7f3d0']}
                        style={styles.expandedBadgeGradient}
                      >
                        <Ionicons name="heart" size={14} color="#059669" />
                        <Text style={styles.expandedCommonBadgeText}>{interest}</Text>
                      </LinearGradient>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* All Interests */}
            {user.interests && user.interests.length > 0 && (
              <View style={styles.expandedSection}>
                <View style={styles.expandedSectionHeader}>
                  <Ionicons name="heart-outline" size={22} color="#111827" />
                  <Text style={styles.expandedSectionTitle}>Interests</Text>
                </View>
                <View style={styles.expandedBadgeContainer}>
                  {user.interests.map((interest, idx) => (
                    <View key={idx} style={styles.expandedInterestBadge}>
                      <Text style={styles.expandedInterestBadgeText}>{interest}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Travel Style */}
            {user.travelStyle && user.travelStyle.length > 0 && (
              <View style={styles.expandedSection}>
                <View style={styles.expandedSectionHeader}>
                  <Ionicons name="airplane-outline" size={22} color="#8b5cf6" />
                  <Text style={[styles.expandedSectionTitle, { color: '#8b5cf6' }]}>
                    Travel Style
                  </Text>
                </View>
                <View style={styles.expandedBadgeContainer}>
                  {user.travelStyle.map((style, idx) => (
                    <View key={idx} style={styles.expandedStyleBadge}>
                      <LinearGradient
                        colors={['#ede9fe', '#ddd6fe']}
                        style={styles.expandedBadgeGradient}
                      >
                        <Ionicons name="checkmark-circle" size={14} color="#7c3aed" />
                        <Text style={styles.expandedStyleBadgeText}>{style}</Text>
                      </LinearGradient>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Bottom Spacing for Action Buttons */}
            <View style={{ height: 120 }} />
          </ScrollView>

          {/* Fixed Action Buttons */}
          <View style={styles.expandedActions}>
            <TouchableOpacity
              style={styles.expandedActionButton}
              onPress={() => {
                if (Platform.OS !== 'web') {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                }
                setExpandedView(false);
                setTimeout(() => onSwipe('left'), 300);
              }}
              activeOpacity={0.9}
            >
              <LinearGradient
                colors={['#ec1111ff', '#993434ff']}
                style={styles.expandedActionGradient}
              >
                <Ionicons name="close" size={32} color="#fff" />
                <Text style={styles.expandedActionText}>Pass</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.expandedActionButton}
              onPress={() => {
                if (Platform.OS !== 'web') {
                  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                }
                setExpandedView(false);
                setTimeout(() => onSwipe('right'), 300);
              }}
              activeOpacity={0.9}
            >
              <LinearGradient
                colors={['#22d263ff', '#1b8461ff']}
                style={styles.expandedActionGradient}
              >
                <Ionicons name="heart" size={32} color="#fff" />
                <Text style={styles.expandedActionText}>Like</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  card: {
    width: SCREEN_WIDTH - 32,
    height: CARD_HEIGHT,
    backgroundColor: '#fff',
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 10,
  },
  photoContainer: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  tapZones: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
  },
  tapZoneLeft: {
    flex: 1,
  },
  tapZoneRight: {
    flex: 1,
  },
  photoIndicators: {
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
    flexDirection: 'row',
    gap: 6,
  },
  photoIndicator: {
    flex: 1,
    height: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    borderRadius: 1.5,
  },
  photoIndicatorActive: {
    backgroundColor: '#fff',
  },
  gradientOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '60%',
  },
  likeLabel: {
    position: 'absolute',
    top: 60,
    right: 24,
    zIndex: 10,
    borderRadius: 16,
    overflow: 'hidden',
    transform: [{ rotate: '12deg' }],
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
  },
  nopeLabel: {
    position: 'absolute',
    top: 60,
    left: 24,
    zIndex: 10,
    borderRadius: 16,
    overflow: 'hidden',
    transform: [{ rotate: '-12deg' }],
    shadowColor: '#ef4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
  },
  labelGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 8,
    borderWidth: 3,
    borderColor: '#fff',
    borderRadius: 16,
  },
  labelText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: 1,
  },
  cardInfo: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    gap: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  nameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 8,
  },
  name: {
    fontSize: 32,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: -0.5,
  },
  verifiedBadge: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  verifiedGradient: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
  },
  infoButtonBlur: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tripInfoContainer: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  tripInfoBlur: {
    borderRadius: 14,
  },
  tripInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
  },
  tripText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
  },
  sameHotelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.4)',
  },
  sameHotelText: {
    color: '#10b981',
    fontSize: 11,
    fontWeight: '700',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  statBadgeBlur: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  statBadge: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  statGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 6,
  },
  statText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  detailsBlur: {
    borderRadius: 16,
    overflow: 'hidden',
    maxHeight: 280,
  },
  detailsContainer: {
    padding: 16,
  },
  detailSection: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#fff',
  },
  bioText: {
    fontSize: 14,
    color: '#e5e7eb',
    lineHeight: 20,
  },
  badgeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  commonInterestBadge: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  interestBadgeGradient: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
  },
  commonInterestText: {
    color: '#10b981',
    fontSize: 13,
    fontWeight: '700',
  },
  interestBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  interestText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  styleBadge: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  styleText: {
    color: '#c4b5fd',
    fontSize: 13,
    fontWeight: '700',
  },
  tripDetails: {
    gap: 10,
  },
  tripDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  tripDetailText: {
    color: '#d1d5db',
    fontSize: 14,
    fontWeight: '500',
  },

  // Expanded View Styles
  expandedContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  expandedPhotoSection: {
    width: '100%',
    height: SCREEN_HEIGHT * 0.55,
    position: 'relative',
  },
  expandedPhoto: {
    width: '100%',
    height: '100%',
  },
  expandedTapZones: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
  },
  expandedTapZoneLeft: {
    flex: 1,
  },
  expandedTapZoneRight: {
    flex: 1,
  },
  expandedPhotoIndicators: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 60 : 40,
    left: 16,
    right: 16,
    flexDirection: 'row',
    gap: 6,
  },
  expandedPhotoIndicator: {
    flex: 1,
    height: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    borderRadius: 1.5,
  },
  expandedPhotoIndicatorActive: {
    backgroundColor: '#fff',
  },
  closeButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : 30,
    right: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  closeButtonBlur: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  expandedPhotoGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 100,
  },
  expandedContent: {
    flex: 1,
    backgroundColor: '#fff',
  },
  expandedHeader: {
    padding: 20,
    backgroundColor: '#fff',
  },
  expandedNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  expandedName: {
    fontSize: 28,
    fontWeight: '800',
    color: '#111827',
    letterSpacing: -0.5,
  },
  expandedVerifiedBadge: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  expandedVerifiedGradient: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  expandedTripCard: {
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 16,
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  expandedTripGradient: {
    padding: 20,
  },
  expandedTripHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  expandedTripTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: 'rgba(255, 255, 255, 0.9)',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  expandedTripDestination: {
    fontSize: 24,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  expandedTripDetails: {
    gap: 8,
  },
  expandedTripDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  expandedTripDetailText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.95)',
    fontWeight: '500',
  },
  expandedSameHotelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    gap: 6,
    marginTop: 12,
    alignSelf: 'flex-start',
  },
  expandedSameHotelText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#059669',
  },
  expandedStatsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  expandedStatCard: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  expandedStatGradient: {
    padding: 16,
    alignItems: 'center',
    gap: 6,
  },
  expandedStatValue: {
    fontSize: 24,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: -0.5,
  },
  expandedStatLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.9)',
  },
  expandedSection: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  expandedSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  expandedSectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
    letterSpacing: -0.3,
  },
  expandedSectionDescription: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 12,
    fontWeight: '500',
  },
  expandedBioText: {
    fontSize: 16,
    color: '#374151',
    lineHeight: 24,
    fontWeight: '400',
  },
  expandedBadgeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  expandedCommonBadge: {
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  expandedBadgeGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 6,
  },
  expandedCommonBadgeText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#059669',
  },
  expandedInterestBadge: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  expandedInterestBadgeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  expandedStyleBadge: {
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#8b5cf6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  expandedStyleBadgeText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#7c3aed',
  },
  expandedActions: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    gap: 12,
    padding: 20,
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 10,
  },
  expandedActionButton: {
    flex: 1,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  expandedActionGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    gap: 10,
  },
  expandedActionText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 0.5,
  },
});