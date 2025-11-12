import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  RefreshControl,
  Switch,
  Platform,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import Animated, {
  FadeInDown,
  FadeInUp,
  FadeInRight,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
} from 'react-native-reanimated';
import { Input } from '../../components/ui/Input';
import api from '../../lib/api';
import { supabase } from '../../lib/supabase';
import { UserProfile } from '../../lib/types';

const { width } = Dimensions.get('window');

export default function ProfileScreen() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState<Partial<UserProfile>>({});
  const [activeTab, setActiveTab] = useState<'overview' | 'settings'>('overview');
  const [notifications, setNotifications] = useState({
    matches: true,
    messages: true,
    trips: true,
  });
  const [privacy, setPrivacy] = useState({
    discovery: true,
    distance: true,
  });

  const pulseAnimation = useSharedValue(1);


  
  useEffect(() => {
    fetchProfile();
    pulseAnimation.value = withRepeat(withSpring(1.15, { damping: 2 }), -1, true);
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/user/profile');
      setProfile(response.data.profile);
      // Ensure about_me exists as an array
      setEditedProfile({ ...response.data.profile, about_me: response.data.profile.about_me || [] });
    } catch (error) {
      console.error('Failed to fetch profile:', error);
      Alert.alert('Error', 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    await fetchProfile();
    setRefreshing(false);
  };

  const handleTabChange = (tab: 'overview' | 'settings') => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    setActiveTab(tab);
  };

  const handleSaveProfile = async () => {
    try {
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }

      // Send editedProfile (only the fields we allow editing)
      const payload: any = {
        full_name: editedProfile.full_name,
        bio: editedProfile.bio,
        interests: editedProfile.interests,
        travel_styles: editedProfile.travel_styles,
        languages_spoken: editedProfile.languages_spoken,
        home_city: editedProfile.home_city,
        occupation: editedProfile.occupation,
        about_me: editedProfile.about_me || [],
      };

      const response = await api.patch('/api/user/profile', payload);

      setProfile(response.data.profile);
      setIsEditing(false);
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (error) {
      console.error('Failed to save profile:', error);
      Alert.alert('Error', 'Failed to update profile');
    }
  };

  const handleImagePick = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'We need camera roll permissions');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
      Alert.alert('Image Selected', 'Image upload feature coming soon!');
    }
  };

  const handleLogout = async () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          if (Platform.OS !== 'web') {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          }
          await supabase.auth.signOut();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseAnimation.value }],
  }));

  // --- About me Q&A helpers ---
  const handleAddQA = () => {
    const about = Array.isArray(editedProfile.about_me) ? [...editedProfile.about_me] : [];
    about.push({ question: '', answer: '' });
    setEditedProfile({ ...editedProfile, about_me: about });
  };

  const handleUpdateQA = (index: number, field: 'question' | 'answer', value: string) => {
    const about = Array.isArray(editedProfile.about_me) ? [...editedProfile.about_me] : [];
    if (!about[index]) return;
    about[index] = { ...about[index], [field]: value };
    setEditedProfile({ ...editedProfile, about_me: about });
  };

  const handleRemoveQA = (index: number) => {
    const about = Array.isArray(editedProfile.about_me) ? [...editedProfile.about_me] : [];
    about.splice(index, 1);
    setEditedProfile({ ...editedProfile, about_me: about });
  };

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
            <Ionicons name="person" size={80} color="#fff" />
          </Animated.View>
          <Text style={styles.loadingText}>Loading your profile...</Text>
        </LinearGradient>
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={styles.errorContainer}>
        <LinearGradient colors={["#ef4444", "#dc2626"]} style={styles.errorIcon}>
          <Ionicons name="alert-circle-outline" size={48} color="#fff" />
        </LinearGradient>
        <Text style={styles.errorTitle}>Error Loading Profile</Text>
        <TouchableOpacity style={styles.retryButtonContainer} onPress={fetchProfile}>
          <LinearGradient colors={["#06b6d4", "#0891b2"]} style={styles.retryButton}>
            <Text style={styles.retryButtonText}>Try Again</Text>
          </LinearGradient>
        </TouchableOpacity>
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
          {/* Avatar Section */}
          <View style={styles.avatarSection}>
            <TouchableOpacity onPress={handleImagePick} style={styles.avatarContainer}>
              {profile.is_verified && (
                <View style={styles.verifiedRing}>
                  <LinearGradient
                    colors={["#10b981", "#059669"]}
                    style={styles.verifiedRingGradient}
                  />
                </View>
              )}
              {profile.profile_photos?.[0] ? (
                <Image source={{ uri: profile.profile_photos[0] }} style={styles.avatar} />
              ) : (
                <LinearGradient
                  colors={["#8b5cf6", "#7c3aed"]}
                  style={styles.avatarPlaceholder}
                >
                  <Text style={styles.avatarInitials}>{getInitials(profile.full_name)}</Text>
                </LinearGradient>
              )}
              <View style={styles.cameraButtonContainer}>
                <LinearGradient colors={["#0f766e", "#14b8a6"]} style={styles.cameraButton}>
                  <Ionicons name="camera" size={18} color="#fff" />
                </LinearGradient>
              </View>
            </TouchableOpacity>

            <View style={styles.nameSection}>
              <View style={styles.nameRow}>
                <Text style={styles.profileName}>{profile.full_name}</Text>
                {profile.is_verified && (
                  <View style={styles.verifiedBadge}>
                    <LinearGradient
                      colors={["#10b981", "#059669"]}
                      style={styles.verifiedBadgeGradient}
                    >
                      <Ionicons name="checkmark-circle" size={20} color="#fff" />
                    </LinearGradient>
                  </View>
                )}
              </View>
              {/* display bio from editedProfile while editing so user sees changes live */}
              <Text style={styles.profileBio}>{(isEditing ? editedProfile.bio : profile.bio) || 'No bio added yet'}</Text>
            </View>
          </View>

          {/* Stats Row */}
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{profile.total_bookings}</Text>
              <Text style={styles.statLabel}>Trips</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{profile.total_matches}</Text>
              <Text style={styles.statLabel}>Buddies</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{profile.interests?.length || 0}</Text>
              <Text style={styles.statLabel}>Interests</Text>
            </View>
          </View>
        </Animated.View>

        {/* Decorative Elements */}
        <View style={styles.decorativeElements}>
          <View style={styles.floatingCircle1} />
          <View style={styles.floatingCircle2} />
        </View>
      </LinearGradient>

      {/* Edit Button (Floating) */}
      <Animated.View entering={FadeInDown.duration(600).delay(200)} style={styles.editButtonContainer}>
        {!isEditing ? (
          <TouchableOpacity
            onPress={() => {
              if (Platform.OS !== 'web') {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              }
              setIsEditing(true);
            }}
            activeOpacity={0.9}
          >
            <LinearGradient
              colors={["#0f766e", "#1db584", "#14b8a6"]}
              style={styles.editButton}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Ionicons name="create" size={20} color="#fff" />
              <Text style={styles.editButtonText}>Edit Profile</Text>
            </LinearGradient>
          </TouchableOpacity>
        ) : (
          <View style={styles.editActions}>
            <TouchableOpacity
              onPress={() => {
                setEditedProfile(profile);
                setIsEditing(false);
              }}
              style={styles.cancelButtonContainer}
              activeOpacity={0.7}
            >
              <View style={styles.cancelButton}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSaveProfile}
              style={styles.saveButtonContainer}
              activeOpacity={0.9}
            >
              <LinearGradient
                colors={["#10b981", "#059669"]}
                style={styles.saveButton}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Ionicons name="checkmark" size={20} color="#fff" />
                <Text style={styles.saveButtonText}>Save</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}
      </Animated.View>

      {/* Modern Tabs with Glassmorphism */}
      <Animated.View entering={FadeInDown.duration(600).delay(300)} style={styles.tabsContainer}>
        <BlurView intensity={80} tint="light" style={styles.tabsBlur}>
          <View style={styles.tabs}>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'overview' && styles.activeTab]}
              onPress={() => handleTabChange('overview')}
              activeOpacity={0.7}
            >
              {activeTab === 'overview' && (
                <LinearGradient
                  colors={["#0f766e", "#1db584", "#14b8a6"]}
                  style={styles.activeTabGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                />
              )}
              <Ionicons
                name="person"
                size={18}
                color={activeTab === 'overview' ? '#fff' : '#6b7280'}
                style={styles.tabIcon}
              />
              <Text style={[styles.tabText, activeTab === 'overview' && styles.activeTabText]}>
                Overview
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'settings' && styles.activeTab]}
              onPress={() => handleTabChange('settings')}
              activeOpacity={0.7}
            >
              {activeTab === 'settings' && (
                <LinearGradient
                  colors={["#0f766e", "#1db584", "#14b8a6"]}
                  style={styles.activeTabGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                />
              )}
              <Ionicons
                name="settings"
                size={18}
                color={activeTab === 'settings' ? '#fff' : '#6b7280'}
                style={styles.tabIcon}
              />
              <Text style={[styles.tabText, activeTab === 'settings' && styles.activeTabText]}>
                Settings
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
            tintColor="#06b6d4"
            colors={["#06b6d4"]}
          />
        }
      >
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <View style={styles.tabContent}>
            {/* About Me */}
            <Animated.View entering={FadeInUp.duration(600).delay(400)}>
              <View style={styles.sectionCard}>
                <View style={styles.sectionHeader}>
                  <LinearGradient
                    colors={["#06b6d4", "#0891b2"]}
                    style={styles.sectionIconGradient}
                  >
                    <Ionicons name="information-circle" size={20} color="#fff" />
                  </LinearGradient>
                  <Text style={styles.sectionTitle}>About Me</Text>
                </View>

                {/* Editable Bio field when editing */}
                {isEditing ? (
                  <View style={{ marginBottom: 12 }}>
                    <Input
                      label="Bio"
                      placeholder="Write a short bio..."
                      value={editedProfile.bio as string}
                      onChangeText={(text: string) => setEditedProfile({ ...editedProfile, bio: text })}
                      multiline
                      numberOfLines={3}
                    />
                  </View>
                ) : (
                  <View style={{ marginBottom: 12 }}>
                    <Text style={[styles.infoValue, { fontSize: 15 }]}>{profile.bio || 'No bio added yet'}</Text>
                  </View>
                )}

                {/* Languages / Interests / Travel styles (unchanged) */}
                {profile.languages_spoken && profile.languages_spoken.length > 0 && (
                  <View style={styles.infoSection}>
                    <Text style={styles.infoLabel}>Languages</Text>
                    <View style={styles.badgeContainer}>
                      {profile.languages_spoken.map((lang, idx) => (
                        <View key={idx} style={styles.badge}>
                          <LinearGradient
                            colors={["rgba(6, 182, 212, 0.1)", "rgba(8, 145, 178, 0.1)"]}
                            style={styles.badgeGradient}
                          >
                            <Ionicons name="language" size={12} color="#06b6d4" />
                            <Text style={styles.badgeText}>{lang}</Text>
                          </LinearGradient>
                        </View>
                      ))}
                    </View>
                  </View>
                )}

                {profile.interests && profile.interests.length > 0 && (
                  <View style={styles.infoSection}>
                    <Text style={styles.infoLabel}>Interests</Text>
                    <View style={styles.badgeContainer}>
                      {profile.interests.map((interest, idx) => (
                        <View key={idx} style={styles.badge}>
                          <LinearGradient
                            colors={["#8b5cf6", "#7c3aed"]}
                            style={styles.badgeGradient}
                          >
                            <Ionicons name="heart" size={12} color="#fff" />
                            <Text style={[styles.badgeText, { color: '#fff' }]}>{interest}</Text>
                          </LinearGradient>
                        </View>
                      ))}
                    </View>
                  </View>
                )}

                {profile.travel_styles && profile.travel_styles.length > 0 && (
                  <View style={styles.infoSection}>
                    <Text style={styles.infoLabel}>Travel Styles</Text>
                    <View style={styles.badgeContainer}>
                      {profile.travel_styles.map((style, idx) => (
                        <View key={idx} style={styles.badge}>
                          <LinearGradient
                            colors={["#10b981", "#059669"]}
                            style={styles.badgeGradient}
                          >
                            <Ionicons name="airplane" size={12} color="#fff" />
                            <Text style={[styles.badgeText, { color: '#fff' }]}>{style}</Text>
                          </LinearGradient>
                        </View>
                      ))}
                    </View>
                  </View>
                )}

                {profile.home_city && (
                  <View style={styles.infoRow}>
                    <View style={styles.infoIconContainer}>
                      <LinearGradient
                        colors={["rgba(6, 182, 212, 0.2)", "rgba(8, 145, 178, 0.2)"]}
                        style={styles.infoIcon}
                      >
                        <Ionicons name="home" size={16} color="#06b6d4" />
                      </LinearGradient>
                    </View>
                    <View style={styles.infoContent}>
                      <Text style={styles.infoLabel}>Home City</Text>
                      <Text style={styles.infoValue}>{profile.home_city}</Text>
                    </View>
                  </View>
                )}

                {profile.occupation && (
                  <View style={styles.infoRow}>
                    <View style={styles.infoIconContainer}>
                      <LinearGradient
                        colors={["rgba(6, 182, 212, 0.2)", "rgba(8, 145, 178, 0.2)"]}
                        style={styles.infoIcon}
                      >
                        <Ionicons name="briefcase" size={16} color="#06b6d4" />
                      </LinearGradient>
                    </View>
                    <View style={styles.infoContent}>
                      <Text style={styles.infoLabel}>Occupation</Text>
                      <Text style={styles.infoValue}>{profile.occupation}</Text>
                    </View>
                  </View>
                )}

                {/* About me Q&A display / edit */}
                <View style={{ marginTop: 8 }}>
                  <Text style={[styles.infoLabel, { marginBottom: 8 }]}>About Me Questions</Text>

                  {/* When editing: show dynamic inputs */}
                  {isEditing ? (
                    <View>
                      {Array.isArray(editedProfile.about_me) && editedProfile.about_me.length > 0 ? (
                        editedProfile.about_me.map((qa: any, idx: number) => (
                          <View key={idx} style={styles.qaRow}>
                            <Input
                              label={`Q ${idx + 1}`}
                              placeholder="Question (e.g. My favourite food)"
                              value={qa.question}
                              onChangeText={(text: string) => handleUpdateQA(idx, 'question', text)}
                            />
                            <Input
                              label={`A ${idx + 1}`}
                              placeholder="Answer"
                              value={qa.answer}
                              onChangeText={(text: string) => handleUpdateQA(idx, 'answer', text)}
                              multiline
                              numberOfLines={2}
                            />
                            <View style={styles.qaActions}>
                              <TouchableOpacity onPress={() => handleRemoveQA(idx)} style={styles.removeQaBtn}>
                                <Text style={styles.removeQaText}>Remove</Text>
                              </TouchableOpacity>
                            </View>
                          </View>
                        ))
                      ) : (
                        <Text style={{ color: '#6b7280', marginBottom: 8 }}>No questions added yet.</Text>
                      )}

                      <TouchableOpacity onPress={handleAddQA} style={styles.addQaBtn} activeOpacity={0.8}>
                        <LinearGradient colors={["#06b6d4", "#0891b2"]} style={styles.addQaGradient}>
                          <Ionicons name="add" size={16} color="#fff" />
                          <Text style={styles.addQaText}>Add question</Text>
                        </LinearGradient>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    // Display mode
                    <View>
                      {profile.about_me && Array.isArray(profile.about_me) && profile.about_me.length > 0 ? (
                        profile.about_me.map((qa: any, idx: number) => (
                          <View key={idx} style={styles.qaDisplayRow}>
                            <Text style={styles.qaQuestion}>{qa.question}</Text>
                            <Text style={styles.qaAnswer}>{qa.answer}</Text>
                          </View>
                        ))
                      ) : (
                        <Text style={{ color: '#6b7280' }}>No additional info added yet.</Text>
                      )}
                    </View>
                  )}
                </View>
              </View>
            </Animated.View>

            {/* Current Trip */}
            {profile.current_trip && (
              <Animated.View entering={FadeInUp.duration(600).delay(500)}>
                <View style={styles.sectionCard}>
                  <View style={styles.sectionHeader}>
                    <LinearGradient
                      colors={["#10b981", "#059669"]}
                      style={styles.sectionIconGradient}
                    >
                      <Ionicons name="airplane" size={20} color="#fff" />
                    </LinearGradient>
                    <Text style={styles.sectionTitle}>Current Trip</Text>
                  </View>

                  <View style={styles.tripCard}>
                    <LinearGradient
                      colors={["rgba(16, 185, 129, 0.1)", "rgba(5, 150, 105, 0.05)"]}
                      style={styles.tripCardGradient}
                    >
                      <View style={styles.tripRow}>
                        <Ionicons name="location" size={20} color="#10b981" />
                        <View style={styles.tripInfo}>
                          <Text style={styles.tripLabel}>Destination</Text>
                          <Text style={styles.tripValue}>{profile.current_trip.destination}</Text>
                        </View>
                      </View>

                      <View style={styles.tripRow}>
                        <Ionicons name="business" size={20} color="#10b981" />
                        <View style={styles.tripInfo}>
                          <Text style={styles.tripLabel}>Hotel</Text>
                          <Text style={styles.tripValue}>{profile.current_trip.hotel}</Text>
                        </View>
                      </View>

                      <View style={styles.tripRow}>
                        <Ionicons name="calendar" size={20} color="#10b981" />
                        <View style={styles.tripInfo}>
                          <Text style={styles.tripLabel}>Dates</Text>
                          <Text style={styles.tripValue}>
                            {new Date(profile.current_trip.check_in).toLocaleDateString()} -{' '}
                            {new Date(profile.current_trip.check_out).toLocaleDateString()}
                          </Text>
                        </View>
                      </View>
                    </LinearGradient>
                  </View>
                </View>
              </Animated.View>
            )}
          </View>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <View style={styles.tabContent}>
            {/* Account Settings */}
            <Animated.View entering={FadeInUp.duration(600).delay(400)}>
              <View style={styles.sectionCard}>
                <View style={styles.sectionHeader}>
                  <LinearGradient
                    colors={["#06b6d4", "#0891b2"]}
                    style={styles.sectionIconGradient}
                  >
                    <Ionicons name="person-circle" size={20} color="#fff" />
                  </LinearGradient>
                  <Text style={styles.sectionTitle}>Account Settings</Text>
                </View>

                <View style={styles.settingRow}>
                  <View style={styles.settingIconContainer}>
                    <LinearGradient
                      colors={["rgba(6, 182, 212, 0.2)", "rgba(8, 145, 178, 0.2)"]}
                      style={styles.settingIcon}
                    >
                      <Ionicons name="mail" size={16} color="#06b6d4" />
                    </LinearGradient>
                  </View>
                  <View style={styles.settingContent}>
                    <Text style={styles.settingLabel}>Email</Text>
                    <Text style={styles.settingValue}>{profile.email}</Text>
                  </View>
                </View>

                {profile.gender && (
                  <View style={styles.settingRow}>
                    <View style={styles.settingIconContainer}>
                      <LinearGradient
                        colors={["rgba(6, 182, 212, 0.2)", "rgba(8, 145, 178, 0.2)"]}
                        style={styles.settingIcon}
                      >
                        <Ionicons name="person" size={16} color="#06b6d4" />
                      </LinearGradient>
                    </View>
                    <View style={styles.settingContent}>
                      <Text style={styles.settingLabel}>Gender</Text>
                      <Text style={styles.settingValue}>{profile.gender}</Text>
                    </View>
                  </View>
                )}

                {profile.age && (
                  <View style={styles.settingRow}>
                    <View style={styles.settingIconContainer}>
                      <LinearGradient
                        colors={["rgba(6, 182, 212, 0.2)", "rgba(8, 145, 178, 0.2)"]}
                        style={styles.settingIcon}
                      >
                        <Ionicons name="calendar" size={16} color="#06b6d4" />
                      </LinearGradient>
                    </View>
                    <View style={styles.settingContent}>
                      <Text style={styles.settingLabel}>Age</Text>
                      <Text style={styles.settingValue}>{profile.age} years old</Text>
                    </View>
                  </View>
                )}
              </View>
            </Animated.View>

            {/* Notifications */}
            <Animated.View entering={FadeInUp.duration(600).delay(500)}>
              <View style={styles.sectionCard}>
                <View style={styles.sectionHeader}>
                  <LinearGradient
                    colors={["#f59e0b", "#d97706"]}
                    style={styles.sectionIconGradient}
                  >
                    <Ionicons name="notifications" size={20} color="#fff" />
                  </LinearGradient>
                  <Text style={styles.sectionTitle}>Notifications</Text>
                </View>

                <SettingToggle
                  icon="heart"
                  label="New matches"
                  description="Get notified when someone likes you back"
                  value={notifications.matches}
                  onValueChange={(value) => {
                    if (Platform.OS !== 'web') {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }
                    setNotifications({ ...notifications, matches: value });
                  }}
                />

                <SettingToggle
                  icon="chatbubble"
                  label="Messages"
                  description="Receive notifications for new messages"
                  value={notifications.messages}
                  onValueChange={(value) => {
                    if (Platform.OS !== 'web') {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }
                    setNotifications({ ...notifications, messages: value });
                  }}
                />

                <SettingToggle
                  icon="airplane"
                  label="Trip updates"
                  description="Notifications about your upcoming trips"
                  value={notifications.trips}
                  onValueChange={(value) => {
                    if (Platform.OS !== 'web') {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }
                    setNotifications({ ...notifications, trips: value });
                  }}
                  isLast
                />
              </View>
            </Animated.View>

            {/* Privacy */}
            <Animated.View entering={FadeInUp.duration(600).delay(600)}>
              <View style={styles.sectionCard}>
                <View style={styles.sectionHeader}>
                  <LinearGradient
                    colors={["#8b5cf6", "#7c3aed"]}
                    style={styles.sectionIconGradient}
                  >
                    <Ionicons name="shield-checkmark" size={20} color="#fff" />
                  </LinearGradient>
                  <Text style={styles.sectionTitle}>Privacy</Text>
                </View>

                <SettingToggle
                  icon="eye"
                  label="Show me in discovery"
                  description="Allow other users to find your profile"
                  value={privacy.discovery}
                  onValueChange={(value) => {
                    if (Platform.OS !== 'web') {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }
                    setPrivacy({ ...privacy, discovery: value });
                  }}
                />

                <SettingToggle
                  icon="locate"
                  label="Show distance"
                  description="Display your distance from other users"
                  value={privacy.distance}
                  onValueChange={(value) => {
                    if (Platform.OS !== 'web') {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }
                    setPrivacy({ ...privacy, distance: value });
                  }}
                  isLast
                />
              </View>
            </Animated.View>

            {/* Logout Button */}
            <Animated.View entering={FadeInUp.duration(600).delay(700)}>
              <TouchableOpacity
                style={styles.logoutButtonContainer}
                onPress={handleLogout}
                activeOpacity={0.9}
              >
                <LinearGradient
                  colors={["#ef4444", "#dc2626"]}
                  style={styles.logoutButton}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Ionicons name="log-out" size={20} color="#fff" />
                  <Text style={styles.logoutButtonText}>Logout</Text>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

// Setting Toggle Component
function SettingToggle({
  icon,
  label,
  description,
  value,
  onValueChange,
  isLast = false,
}: {
  icon: string;
  label: string;
  description: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  isLast?: boolean;
}) {
  return (
    <View style={[styles.settingToggleRow, !isLast && styles.settingToggleBorder]}>
      <View style={styles.settingToggleLeft}>
        <View style={styles.settingToggleIconContainer}>
          <LinearGradient
            colors={["rgba(6, 182, 212, 0.2)", "rgba(8, 145, 178, 0.2)"]}
            style={styles.settingToggleIcon}
          >
            <Ionicons name={icon as any} size={16} color="#06b6d4" />
          </LinearGradient>
        </View>
        <View style={styles.settingToggleContent}>
          <Text style={styles.settingToggleLabel}>{label}</Text>
          <Text style={styles.settingToggleDesc}>{description}</Text>
        </View>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: '#e5e7eb', true: '#06b6d4' }}
        thumbColor={value ? '#fff' : '#f3f4f6'}
        ios_backgroundColor="#e5e7eb"
      />
    </View>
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#f5f7fa',
  },
  errorIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 24,
  },
  retryButtonContainer: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  retryButton: {
    paddingHorizontal: 28,
    paddingVertical: 16,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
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
  avatarSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  verifiedRing: {
    position: 'absolute',
    top: -4,
    left: -4,
    right: -4,
    bottom: -4,
    borderRadius: 66,
    zIndex: 1,
  },
  verifiedRingGradient: {
    flex: 1,
    borderRadius: 66,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: '#fff',
  },
  avatarPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#fff',
  },
  avatarInitials: {
    fontSize: 48,
    fontWeight: '800',
    color: '#fff',
  },
  cameraButtonContainer: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    borderRadius: 18,
    overflow: 'hidden',
    shadowColor: '#06b6d4',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 6,
  },
  cameraButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
  },
  nameSection: {
    alignItems: 'center',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  profileName: {
    fontSize: 28,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: -0.5,
  },
  verifiedBadge: {
    marginLeft: 8,
    borderRadius: 12,
    overflow: 'hidden',
  },
  verifiedBadgeGradient: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileBio: {
    fontSize: 15,
    color: 'rgba(255, 255, 255, 0.95)',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 20,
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
  floatingCircle1: {
    position: 'absolute',
    bottom: 40,
    right: 30,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  floatingCircle2: {
    position: 'absolute',
    top: 80,
    right: 80,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
  },
  editButtonContainer: {
    marginTop: -20,
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 16,
    shadowColor: '#06b6d4',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
    gap: 8,
  },
  editButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
  },
  editActions: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButtonContainer: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  cancelButton: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    backgroundColor: '#fff',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderRadius: 16,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#6b7280',
  },
  saveButtonContainer: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 24,
    gap: 8,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
  },
  tabsContainer: {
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
    shadowColor: '#06b6d4',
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
  tabContent: {
    paddingHorizontal: 20,
  },
  sectionCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  sectionIconGradient: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827',
    letterSpacing: -0.3,
  },
  infoSection: {
    marginBottom: 20,
  },
  infoLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#6b7280',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  badgeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  badge: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  badgeGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 6,
  },
  badgeText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#06b6d4',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  infoIconContainer: {
    marginRight: 14,
  },
  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoContent: {
    flex: 1,
  },
  infoValue: {
    fontSize: 15,
    color: '#111827',
    fontWeight: '600',
    marginTop: 2,
  },
  tripCard: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  tripCardGradient: {
    padding: 16,
  },
  tripRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  tripInfo: {
    flex: 1,
    marginLeft: 14,
  },
  tripLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#10b981',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  tripValue: {
    fontSize: 15,
    color: '#111827',
    fontWeight: '600',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  settingIconContainer: {
    marginRight: 14,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingContent: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#6b7280',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  settingValue: {
    fontSize: 15,
    color: '#111827',
    fontWeight: '600',
  },
  settingToggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
  },
  settingToggleBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  settingToggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 16,
  },
  settingToggleIconContainer: {
    marginRight: 14,
  },
  settingToggleIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingToggleContent: {
    flex: 1,
  },
  settingToggleLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  settingToggleDesc: {
    fontSize: 13,
    color: '#6b7280',
    lineHeight: 18,
  },
  logoutButtonContainer: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#ef4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 10,
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
  },

  /* QA styles */
  qaRow: {
    marginBottom: 12,
    backgroundColor: '#f8fafc',
    padding: 12,
    borderRadius: 12,
  },
  qaActions: {
    marginTop: 8,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  removeQaBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  removeQaText: {
    color: '#ef4444',
    fontWeight: '700',
  },
  addQaBtn: {
    marginTop: 8,
    alignSelf: 'flex-start',
    borderRadius: 12,
    overflow: 'hidden',
  },
  addQaGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  addQaText: {
    color: '#fff',
    fontWeight: '800',
  },
  qaDisplayRow: {
    marginBottom: 12,
  },
  qaQuestion: {
    fontWeight: '800',
    fontSize: 14,
    color: '#111827',
  },
  qaAnswer: {
    marginTop: 4,
    color: '#374151',
    fontSize: 14,
  },
});
