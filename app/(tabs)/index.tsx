"use client"

import { useState, useEffect } from "react"
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ImageBackground,
  Dimensions,
  Platform,
} from "react-native"
import { router } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import { LinearGradient } from "expo-linear-gradient"
import { BlurView } from "expo-blur"
import * as Haptics from "expo-haptics"
import Animated, {
  FadeInDown,
  FadeInUp,
  FadeInRight,
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSpring,
  withTiming,
  Easing,
} from "react-native-reanimated"
import { statsService, type DashboardStats } from "../../lib/services/statsService"
import AsyncStorage from "@react-native-async-storage/async-storage"

const { width } = Dimensions.get("window")

interface CurrentTrip {
  destination: string
  hotel: string
  checkIn: string
  checkOut: string
}

interface TravelGoal {
  id: string
  title: string
  image: string
  progress: number
  color: string
}

interface RecommendedPlace {
  id: string
  name: string
  location: string
  image: string
  description: string
}

interface FriendLocation {
  id: string
  name: string
  location: string
  image: string
  friends: Array<{ name: string; avatar: string }>
  description: string
}

interface QuickAction {
  id: string
  icon: string
  label: string
  color: string
  gradient: string[]
  route: string
}

export default function DashboardScreen() {
  const [userName, setUserName] = useState("Traveler")
  const [currentTrip, setCurrentTrip] = useState<CurrentTrip | null>(null)
  const [stats, setStats] = useState<DashboardStats>({
    matches: 0,
    chats: 0,
    groups: 0,
    plans: 0,
  })
  const [refreshing, setRefreshing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [currentQuoteIndex, setCurrentQuoteIndex] = useState(0)
  const quoteOpacity = useSharedValue(1)

  const travelQuotes = [
    "Adventure awaits, find your travel buddy! ✈️",
    "Swipe right on your next adventure 🌍",
    "Travel far, meet your match along the way 💫",
    "Life's a journey, better with the right companion 🗺️",
    "Collect moments, not things - with great company 🌅",
    "Find someone who shares your wanderlust ❤️",
    "Love and travel: the perfect combination 💕",
    "Explore the world, discover yourself and others 🌟",
    "Adventures are better when shared 🎒",
    "Your next chapter starts with a connection ✨",
  ]

  const quickActions: QuickAction[] = [
    {
      id: "1",
      icon: "compass",
      label: "Explore",
      color: "#8b5cf6",
      gradient: ["#8b5cf6", "#6d28d9"],
      route: "/(tabs)/discover",
    },
    {
      id: "2",
      icon: "calendar",
      label: "Plan Trip",
      color: "#06b6d4",
      gradient: ["#06b6d4", "#0891b2"],
      route: "/(tabs)/discover",
    },
    {
      id: "3",
      icon: "people",
      label: "Find Buddies",
      color: "#f59e0b",
      gradient: ["#f59e0b", "#d97706"],
      route: "/(tabs)/matches",
    },
    {
      id: "4",
      icon: "map",
      label: "My Trips",
      color: "#10b981",
      gradient: ["#10b981", "#059669"],
      route: "/(tabs)/profile",
    },
  ]

  const recommendedPlaces: RecommendedPlace[] = [
    {
      id: "1",
      name: "Victoria Falls",
      location: "Africa",
      image: "https://images.unsplash.com/photo-1504681869696-d977211a4e38?w=400&h=300&fit=crop",
      description: "Experience the thunderous beauty of one of the world's largest waterfalls",
    },
    {
      id: "2",
      name: "Manali",
      location: "India",
      image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop",
      description: "Himalayan paradise perfect for adventure seekers and nature lovers",
    },
  ]

  const friendLocations: FriendLocation[] = [
    {
      id: "1",
      name: "Kyle",
      location: "Loch Ness",
      image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop",
      friends: [
        { name: "Kyle", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Kyle" },
        { name: "Nolan", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Nolan" },
        { name: "Anne", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Anne" },
      ],
      description: "Hunting for the monster! Join us for an epic adventure 🐉",
    },
    {
      id: "2",
      name: "Monica",
      location: "Rajasthan",
      image: "https://images.unsplash.com/photo-1518635017498-74e7b5265980?w=400&h=300&fit=crop",
      friends: [
        { name: "Monica", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Monica" },
        { name: "Rose", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Rose" },
        { name: "Anne", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Anne" },
      ],
      description: "Exploring majestic palaces and vibrant culture 🏰✨",
    },
  ]

  const [travelGoals] = useState<TravelGoal[]>([
    {
      id: "1",
      title: "Everest Base Camp",
      image: "https://images.unsplash.com/photo-1486870591958-9b9d0d1dda99?w=400",
      progress: 62,
      color: "#3b82f6",
    },
    {
      id: "2",
      title: "Sahara Desert",
      image: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=400",
      progress: 24,
      color: "#f59e0b",
    },
    {
      id: "3",
      title: "Great Wall",
      image: "https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=400",
      progress: 45,
      color: "#ef4444",
    },
  ])

  const pulseAnimation = useSharedValue(1)
  const scrollY = useSharedValue(0)

  useEffect(() => {
    loadDashboardData()
    pulseAnimation.value = withRepeat(withSpring(1.15, { damping: 2 }), -1, true)
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentQuoteIndex((prev: number) => (prev + 1) % travelQuotes.length)
    }, 4000) // Change quote every 4 seconds

    return () => clearInterval(interval)
  }, [travelQuotes.length])

  useEffect(() => {
    // Animate on quote change
    quoteOpacity.value = 0
    quoteOpacity.value = withTiming(1, { duration: 800 })
  }, [currentQuoteIndex])

  const quoteAnimatedStyle = useAnimatedStyle(() => ({
    opacity: quoteOpacity.value,
  }))

  const loadDashboardData = async () => {
    try {
      const userProfile = await AsyncStorage.getItem("userProfile")
      if (userProfile) {
        const profile = JSON.parse(userProfile)
        setUserName(profile.full_name?.split(" ")[0] || "Traveler")

        if (profile.current_trip) {
          setCurrentTrip({
            destination: profile.current_trip.destination,
            hotel: profile.current_trip.hotel,
            checkIn: profile.current_trip.check_in,
            checkOut: profile.current_trip.check_out,
          })
        }
      }

      const statsData = await statsService.getDashboardStats()
      setStats(statsData)
    } catch (error) {
      console.error("Failed to load dashboard data:", error)
    } finally {
      setLoading(false)
    }
  }

  const onRefresh = async () => {
    setRefreshing(true)
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    }
    await loadDashboardData()
    setRefreshing(false)
  }

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseAnimation.value }],
  }))

  const handleQuickAction = (route: string) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    }
    router.push(route as any)
  }

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#1db584"
            colors={["#1db584"]}
          />
        }
      >
        {/* Hero Section with Gradient */}
        <LinearGradient
          colors={["#0f766e", "#1db584", "#14b8a6"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroSection}
        >
          <Animated.View entering={FadeInDown.duration(600).springify()} style={styles.header}>
            <View style={styles.headerContent}>
              <TouchableOpacity
                style={styles.profileCircle}
                onPress={() => {
                  if (Platform.OS !== "web") {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
                  }
                  router.push("/(tabs)/profile")
                }}
                activeOpacity={0.8}
              >
                <Ionicons name="person" size={24} color="#fff" />
              </TouchableOpacity>
              <View style={styles.greetingContainer}>
                <Text style={styles.greeting}>Welcome back,</Text>
                <Text style={styles.heroTitle}>{userName} ✈️</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.notificationButton}
              onPress={() => {
                if (Platform.OS !== "web") {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
                }
                router.push("/(tabs)/profile")
              }}
              activeOpacity={0.8}
            >
              <Animated.View style={pulseStyle}>
                <View style={styles.notificationBadge}>
                  <Text style={styles.badgeText}>3</Text>
                </View>
              </Animated.View>
              <Ionicons name="notifications-outline" size={26} color="#fff" />
            </TouchableOpacity>
          </Animated.View>

          {/* Decorative Elements */}
          <Animated.View entering={FadeInUp.duration(800).delay(200)} style={styles.decorativeElements}>
            <View style={styles.floatingBubble1} />
            <View style={styles.floatingBubble2} />
            <View style={styles.floatingBubble3} />
          </Animated.View>
        </LinearGradient>

        {/* Content Section */}
        <View style={styles.contentSection}>
          {/* Quotes Box with Glassmorphism */}
          <Animated.View entering={FadeInDown.duration(600).delay(300)} style={styles.quotesContainer}>
            <BlurView intensity={80} tint="light" style={styles.quotesBoxBlur}>
              <View style={styles.quotesBox}>
                <Ionicons name="sparkles" size={20} color="#1db584" />
                <Animated.Text style={[styles.quoteText, quoteAnimatedStyle]}>
                  {travelQuotes[currentQuoteIndex]}
                </Animated.Text>
                <View style={styles.quoteDots}>
                  {travelQuotes.map((_, index) => (
                    <View
                      key={index}
                      style={[
                        styles.quoteDot,
                        currentQuoteIndex === index && styles.quoteDotActive,
                      ]}
                    />
                  ))}
                </View>
              </View>
            </BlurView>
          </Animated.View>

      

          {/* Enhanced Stats Section */}
          <Animated.View entering={FadeInUp.duration(600).delay(700)} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Your Activity</Text>
            </View>
            <View style={styles.statsGrid}>
              <EnhancedStatCard
                icon="heart"
                value={stats.matches}
                label="Matches"
                color="#25967fff"
                gradient={["#ef4444", "#dc2626"]}
                delay={800}
              />
              <EnhancedStatCard
                icon="chatbubble-ellipses"
                value={stats.chats}
                label="Active Chats"
                color="#3b82f6"
                gradient={["#3b82f6", "#2563eb"]}
                delay={900}
              />
              <EnhancedStatCard
                icon="people"
                value={stats.groups}
                label="Groups"
                color="#1db584"
                gradient={["#1db584", "#16a085"]}
                delay={1000}
              />
              <EnhancedStatCard
                icon="location"
                value={stats.plans}
                label="Saved Places"
                color="#8b5cf6"
                gradient={["#8b5cf6", "#7c3aed"]}
                delay={1100}
              />
            </View>
          </Animated.View>

          {/* Recommended Places */}
          <Animated.View entering={FadeInUp.duration(600).delay(1200)} style={styles.section}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>Trending Destinations</Text>
                <Text style={styles.sectionSubtitle}>Discover amazing places</Text>
              </View>
              <View style={styles.trendingBadge}>
                <Ionicons name="flame" size={14} color="#fff" />
                <Text style={styles.trendingText}>24 New</Text>
              </View>
            </View>

            <View style={styles.placesGrid}>
              {recommendedPlaces.map((place, index) => (
                <ModernPlaceCard
                  key={place.id}
                  place={place}
                  delay={1300 + index * 100}
                  onPress={() => {
                    if (Platform.OS !== "web") {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
                    }
                    router.push("/(tabs)/discover")
                  }}
                />
              ))}
            </View>
          </Animated.View>

          {/* Friends Locations */}
          {/* <Animated.View entering={FadeInUp.duration(600).delay(1500)} style={styles.section}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>Friends on the Move</Text>
                <Text style={styles.sectionSubtitle}>See where your buddies are</Text>
              </View>
              <TouchableOpacity onPress={() => router.push("/(tabs)/matches")}>
                <Text style={styles.seeAllLink}>See All →</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.friendLocationsContainer}>
              {friendLocations.map((location, index) => (
                <ModernFriendCard
                  key={location.id}
                  location={location}
                  delay={1600 + index * 150}
                  onPress={() => {
                    if (Platform.OS !== "web") {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
                    }
                    router.push("/(tabs)/matches")
                  }}
                />
              ))}
            </View>
          </Animated.View> */}

          {/* Travel Goals */}
          <Animated.View entering={FadeInUp.duration(600).delay(1800)} style={styles.section}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>Your Travel Goals</Text>
                <Text style={styles.sectionSubtitle}>Keep dreaming, keep traveling</Text>
              </View>
              <TouchableOpacity>
                <Ionicons name="add-circle" size={28} color="#1db584" />
              </TouchableOpacity>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.goalsScrollContent}
            >
              {travelGoals.map((goal, index) => (
                <ModernGoalCard key={goal.id} goal={goal} delay={1900 + index * 100} />
              ))}
            </ScrollView>
          </Animated.View>
              {/* Quick Actions */}
          <Animated.View entering={FadeInUp.duration(600).delay(400)} style={styles.section}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <View style={styles.quickActionsGrid}>
              {quickActions.map((action, index) => (
                <QuickActionButton
                  key={action.id}
                  action={action}
                  delay={500 + index * 100}
                  onPress={() => handleQuickAction(action.route)}
                />
              ))}
            </View>
          </Animated.View>
        </View>
      </ScrollView>
    </View>
  )
}

// Quick Action Button Component
function QuickActionButton({
  action,
  delay,
  onPress,
}: {
  action: QuickAction
  delay: number
  onPress: () => void
}) {
  const scale = useSharedValue(1)

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }))

  const handlePressIn = () => {
    scale.value = withSpring(0.95)
  }

  const handlePressOut = () => {
    scale.value = withSpring(1)
  }

  return (
    <Animated.View entering={FadeInUp.duration(600).delay(delay)}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.9}
      >
        <Animated.View style={[styles.quickActionCard, animatedStyle]}>
          <LinearGradient colors={action.gradient} style={styles.quickActionGradient}>
            <View style={styles.quickActionIconContainer}>
              <Ionicons name={action.icon as any} size={24} color="#fff" />
            </View>
            <Text style={styles.quickActionLabel}>{action.label}</Text>
          </LinearGradient>
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  )
}

// Enhanced Stat Card Component
function EnhancedStatCard({
  icon,
  value,
  label,
  color,
  gradient,
  delay,
}: {
  icon: string
  value: number
  label: string
  color: string
  gradient: string[]
  delay: number
}) {
  const scale = useSharedValue(1)

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }))

  const handlePress = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    }
    scale.value = withSpring(0.95)
    setTimeout(() => {
      scale.value = withSpring(1)
    }, 100)
  }

  return (
    <Animated.View entering={FadeInUp.duration(600).delay(delay)}>
      <TouchableOpacity onPress={handlePress} activeOpacity={0.9}>
        <Animated.View style={[styles.enhancedStatCard, animatedStyle]}>
          <LinearGradient colors={[...gradient, gradient[1]]} style={styles.statCardGradient}>
            <View style={styles.statCardHeader}>
              <View style={styles.statIconWrapper}>
                <Ionicons name={icon as any} size={22} color="#fff" />
              </View>
              <Ionicons name="chevron-forward" size={18} color="rgba(255,255,255,0.6)" />
            </View>
            <View style={styles.statCardContent}>
              <Text style={styles.statCardValue}>{value}</Text>
              <Text style={styles.statCardLabel}>{label}</Text>
            </View>
          </LinearGradient>
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  )
}

// Modern Place Card Component
function ModernPlaceCard({
  place,
  delay,
  onPress,
}: {
  place: RecommendedPlace
  delay: number
  onPress: () => void
}) {
  const scale = useSharedValue(1)

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }))

  const handlePressIn = () => {
    scale.value = withSpring(0.98)
  }

  const handlePressOut = () => {
    scale.value = withSpring(1)
  }

  return (
    <Animated.View entering={FadeInUp.duration(600).delay(delay)} style={styles.modernPlaceContainer}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.9}
      >
        <Animated.View style={[styles.modernPlaceCard, animatedStyle]}>
          <ImageBackground source={{ uri: place.image }} style={styles.modernPlaceImage} imageStyle={styles.placeImageStyle}>
            <LinearGradient
              colors={["transparent", "rgba(0,0,0,0.3)", "rgba(0,0,0,0.85)"]}
              style={styles.modernPlaceOverlay}
            >
              <View style={styles.placeCardHeader}>
                <View style={styles.placeLocationBadge}>
                  <Ionicons name="location" size={12} color="#fff" />
                  <Text style={styles.placeLocationText}>{place.location}</Text>
                </View>
                <TouchableOpacity style={styles.favoriteButton}>
                  <Ionicons name="heart-outline" size={20} color="#fff" />
                </TouchableOpacity>
              </View>
              <View style={styles.placeCardFooter}>
                <Text style={styles.modernPlaceName}>{place.name}</Text>
                <Text style={styles.modernPlaceDescription} numberOfLines={2}>
                  {place.description}
                </Text>
              </View>
            </LinearGradient>
          </ImageBackground>
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  )
}

// Modern Friend Card Component
function ModernFriendCard({
  location,
  delay,
  onPress,
}: {
  location: FriendLocation
  delay: number
  onPress: () => void
}) {
  const scale = useSharedValue(1)

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }))

  const handlePressIn = () => {
    scale.value = withSpring(0.98)
  }

  const handlePressOut = () => {
    scale.value = withSpring(1)
  }

  return (
    <Animated.View entering={FadeInUp.duration(600).delay(delay)}>
      <TouchableOpacity onPress={onPress} onPressIn={handlePressIn} onPressOut={handlePressOut} activeOpacity={0.9}>
        <Animated.View style={[styles.modernFriendCard, animatedStyle]}>
          <ImageBackground
            source={{ uri: location.image }}
            style={styles.friendCardImage}
            imageStyle={styles.friendCardImageStyle}
          >
            <LinearGradient
              colors={["transparent", "rgba(0,0,0,0.4)", "rgba(0,0,0,0.9)"]}
              style={styles.modernFriendOverlay}
            >
              <View style={styles.friendCardTop}>
                <View style={styles.modernFriendAvatars}>
                  {location.friends.slice(0, 3).map((friend, i) => (
                    <View key={i} style={[styles.modernAvatarCircle, i > 0 && { marginLeft: -14 }]}>
                      <LinearGradient colors={["#1db584", "#16a085"]} style={styles.avatarGradient}>
                        <Text style={styles.modernAvatarText}>{friend.name[0]}</Text>
                      </LinearGradient>
                    </View>
                  ))}
                  {location.friends.length > 3 && (
                    <View style={[styles.modernAvatarCircle, { marginLeft: -14 }]}>
                      <LinearGradient colors={["#6b7280", "#4b5563"]} style={styles.avatarGradient}>
                        <Text style={styles.modernAvatarText}>+{location.friends.length - 3}</Text>
                      </LinearGradient>
                    </View>
                  )}
                </View>
                <View style={styles.liveIndicator}>
                  <View style={styles.liveDot} />
                  <Text style={styles.liveText}>Live</Text>
                </View>
              </View>
              <View style={styles.friendCardBottom}>
                <Text style={styles.modernFriendName}>{location.name}</Text>
                <View style={styles.modernFriendLocationRow}>
                  <Ionicons name="location" size={14} color="rgba(255,255,255,0.8)" />
                  <Text style={styles.modernFriendLocation}>{location.location}</Text>
                </View>
                <Text style={styles.modernFriendDescription} numberOfLines={2}>
                  {location.description}
                </Text>
              </View>
            </LinearGradient>
          </ImageBackground>
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  )
}

// Modern Goal Card Component
function ModernGoalCard({ goal, delay }: { goal: TravelGoal; delay: number }) {
  const scale = useSharedValue(1)
  const progressAnim = useSharedValue(0)

  useEffect(() => {
    progressAnim.value = withTiming(goal.progress, {
      duration: 1500,
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),
    })
  }, [goal.progress])

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }))

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progressAnim.value}%`,
  }))

  const handlePressIn = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    }
    scale.value = withSpring(0.95)
  }

  const handlePressOut = () => {
    scale.value = withSpring(1)
  }

  return (
    <Animated.View entering={FadeInRight.duration(600).delay(delay)}>
      <TouchableOpacity onPressIn={handlePressIn} onPressOut={handlePressOut} activeOpacity={0.9}>
        <Animated.View style={[styles.modernGoalCard, animatedStyle]}>
          <ImageBackground source={{ uri: goal.image }} style={styles.goalImage} imageStyle={styles.goalImageStyle}>
            <LinearGradient
              colors={["transparent", "rgba(0,0,0,0.5)", "rgba(0,0,0,0.95)"]}
              style={styles.modernGoalGradient}
            >
              <View style={styles.goalCardHeader}>
                <View style={styles.goalPercentBadge}>
                  <Text style={styles.goalPercentText}>{goal.progress}%</Text>
                </View>
              </View>
              <View style={styles.goalCardContent}>
                <Text style={styles.modernGoalTitle}>{goal.title}</Text>
                <View style={styles.modernProgressContainer}>
                  <View style={styles.modernProgressBar}>
                    <Animated.View style={[styles.modernProgressFill, progressStyle, { backgroundColor: goal.color }]} />
                  </View>
                  <Text style={styles.modernProgressText}>
                    {goal.progress}% complete
                  </Text>
                </View>
              </View>
            </LinearGradient>
          </ImageBackground>
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f7fa",
  },
  heroSection: {
    paddingTop: 60,
    paddingBottom: 70,
    paddingHorizontal: 20,
    position: "relative",
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
    zIndex: 10,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  profileCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  greetingContainer: {
    flex: 1,
  },
  greeting: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.85)",
    fontWeight: "500",
    letterSpacing: 0.3,
  },
  heroTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: "#fff",
    marginTop: 4,
    letterSpacing: -0.5,
  },
  notificationButton: {
    position: "relative",
    padding: 10,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  notificationBadge: {
    position: "absolute",
    top: 4,
    right: 4,
    minWidth: 18,
    height: 18,
    backgroundColor: "#ef4444",
    borderRadius: 9,
    borderWidth: 2,
    borderColor: "#fff",
    zIndex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  badgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "700",
  },
  decorativeElements: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: "100%",
    height: "100%",
  },
  floatingBubble1: {
    position: "absolute",
    bottom: 30,
    right: 50,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "rgba(255, 255, 255, 0.06)",
  },
  floatingBubble2: {
    position: "absolute",
    top: 50,
    right: 20,
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "rgba(255, 255, 255, 0.04)",
  },
  floatingBubble3: {
    position: "absolute",
    bottom: 120,
    right: 150,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
  },
  contentSection: {
    marginTop: -40,
    paddingHorizontal: 20,
    paddingBottom: 120,
  },
  quotesContainer: {
    marginBottom: 24,
  },
  quotesBoxBlur: {
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  quotesBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    paddingHorizontal: 20,
    paddingVertical: 18,
    gap: 12,
  },
  quoteText: {
    flex: 1,
    fontSize: 14,
    color: "#1f2937",
    fontWeight: "600",
    textAlign: "center",
    lineHeight: 20,
  },
  quoteDots: {
    flexDirection: "row",
    gap: 4,
  },
  quoteDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#d1d5db",
  },
  quoteDotActive: {
    backgroundColor: "#1db584",
    width: 12,
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#111827",
    letterSpacing: -0.5,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: "#6b7280",
    fontWeight: "500",
    marginTop: 2,
  },
  seeAllLink: {
    fontSize: 14,
    color: "#1db584",
    fontWeight: "700",
  },
  trendingBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ef4444",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  trendingText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
  },

  // Quick Actions
  quickActionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  quickActionCard: {
    width: (width - 52) / 2,
    height: 100,
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  quickActionGradient: {
    flex: 1,
    padding: 16,
    justifyContent: "space-between",
  },
  quickActionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    justifyContent: "center",
    alignItems: "center",
  },
  quickActionLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: "#fff",
    letterSpacing: -0.2,
  },

  // Enhanced Stats
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  enhancedStatCard: {
    width: (width - 52) / 2,
    height: 120,
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  statCardGradient: {
    flex: 1,
    padding: 16,
    justifyContent: "space-between",
  },
  statCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statIconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    justifyContent: "center",
    alignItems: "center",
  },
  statCardContent: {
    gap: 4,
  },
  statCardValue: {
    fontSize: 28,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: -0.5,
  },
  statCardLabel: {
    fontSize: 13,
    color: "rgba(255, 255, 255, 0.85)",
    fontWeight: "600",
  },

  // Modern Place Cards
  placesGrid: {
    gap: 16,
  },
  modernPlaceContainer: {
    marginBottom: 4,
  },
  modernPlaceCard: {
    height: 220,
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  modernPlaceImage: {
    width: "100%",
    height: "100%",
  },
  placeImageStyle: {
    borderRadius: 20,
  },
  modernPlaceOverlay: {
    flex: 1,
    justifyContent: "space-between",
    padding: 16,
  },
  placeCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  placeLocationBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  placeLocationText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  favoriteButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  placeCardFooter: {
    gap: 6,
  },
  modernPlaceName: {
    fontSize: 22,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: -0.5,
  },
  modernPlaceDescription: {
    fontSize: 13,
    color: "rgba(255, 255, 255, 0.9)",
    lineHeight: 18,
    fontWeight: "500",
  },

  // Modern Friend Cards
  friendLocationsContainer: {
    gap: 16,
  },
  modernFriendCard: {
    height: 240,
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  friendCardImage: {
    width: "100%",
    height: "100%",
  },
  friendCardImageStyle: {
    borderRadius: 20,
  },
  modernFriendOverlay: {
    flex: 1,
    justifyContent: "space-between",
    padding: 16,
  },
  friendCardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  modernFriendAvatars: {
    flexDirection: "row",
    alignItems: "center",
  },
  modernAvatarCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 3,
    borderColor: "#fff",
  },
  avatarGradient: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  modernAvatarText: {
    fontSize: 14,
    fontWeight: "800",
    color: "#fff",
  },
  liveIndicator: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(239, 68, 68, 0.9)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 6,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#fff",
  },
  liveText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
  },
  friendCardBottom: {
    gap: 6,
  },
  modernFriendName: {
    fontSize: 20,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: -0.3,
  },
  modernFriendLocationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  modernFriendLocation: {
    fontSize: 13,
    color: "rgba(255, 255, 255, 0.9)",
    fontWeight: "600",
  },
  modernFriendDescription: {
    fontSize: 13,
    color: "rgba(255, 255, 255, 0.85)",
    lineHeight: 18,
    fontWeight: "500",
  },

  // Modern Goal Cards
  goalsScrollContent: {
    paddingRight: 20,
    gap: 12,
  },
  modernGoalCard: {
    width: 160,
    height: 200,
    borderRadius: 18,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  goalImage: {
    width: "100%",
    height: "100%",
  },
  goalImageStyle: {
    borderRadius: 18,
  },
  modernGoalGradient: {
    flex: 1,
    justifyContent: "space-between",
    padding: 14,
  },
  goalCardHeader: {
    alignItems: "flex-end",
  },
  goalPercentBadge: {
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  goalPercentText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "800",
  },
  goalCardContent: {
    gap: 10,
  },
  modernGoalTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: -0.3,
  },
  modernProgressContainer: {
    gap: 6,
  },
  modernProgressBar: {
    height: 6,
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    borderRadius: 3,
    overflow: "hidden",
  },
  modernProgressFill: {
    height: "100%",
    borderRadius: 3,
  },
  modernProgressText: {
    fontSize: 11,
    color: "rgba(255, 255, 255, 0.85)",
    fontWeight: "700",
  },
})