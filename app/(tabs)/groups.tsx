import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Modal,
  TextInput,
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
  FadeInRight,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
} from 'react-native-reanimated';
import { Input } from '../../components/ui/Input';
import { groupService, Group } from '../../lib/services/groupService';

const { width } = Dimensions.get('window');

type GroupType = 'all' | 'hotel' | 'city' | 'interest';

export default function GroupsScreen() {
  const [activeTab, setActiveTab] = useState<'discover' | 'myGroups'>('discover');
  const [selectedType, setSelectedType] = useState<GroupType>('all');
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const pulseAnimation = useSharedValue(1);

  useEffect(() => {
    fetchGroups();
    pulseAnimation.value = withRepeat(withSpring(1.15, { damping: 2 }), -1, true);
  }, [activeTab, selectedType]);

  const fetchGroups = async () => {
    try {
      setLoading(true);
      const filters = {
        type: selectedType === 'all' ? undefined : selectedType,
        myGroups: activeTab === 'myGroups',
      };
      const groupsData = await groupService.getGroups(filters);
      setGroups(groupsData);
    } catch (error: any) {
      console.error('Failed to fetch groups:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    await fetchGroups();
    setRefreshing(false);
  };

  const handleTabChange = (tab: 'discover' | 'myGroups') => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    setActiveTab(tab);
  };

  const handleJoinGroup = async (groupId: string) => {
    try {
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      const result = await groupService.joinGroup(groupId);
      Alert.alert('Success', result.message);
      fetchGroups();
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  const handleLeaveGroup = async (groupId: string) => {
    Alert.alert('Leave Group', 'Are you sure you want to leave this group?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Leave',
        style: 'destructive',
        onPress: async () => {
          try {
            await groupService.leaveGroup(groupId);
            Alert.alert('Success', 'Left group successfully');
            fetchGroups();
          } catch (error: any) {
            Alert.alert('Error', error.message);
          }
        },
      },
    ]);
  };

  const getGroupIcon = (type: string) => {
    switch (type) {
      case 'hotel':
        return 'business';
      case 'city':
        return 'location';
      case 'interest':
        return 'heart';
      default:
        return 'people';
    }
  };

  const getGroupGradient = (type: string) => {
    switch (type) {
      case 'hotel':
        return ['#10b981', '#059669'];
      case 'city':
        return ['#3b82f6', '#2563eb'];
      case 'interest':
        return ['#f59e0b', '#d97706'];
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
            <Ionicons name="people" size={80} color="#fff" />
          </Animated.View>
          <Text style={styles.loadingText}>Finding groups...</Text>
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
              <Text style={styles.title}>Groups </Text>
              <Text style={styles.subtitle}>Connect with fellow travelers</Text>
            </View>
            <TouchableOpacity
              style={styles.createButton}
              onPress={() => {
                if (Platform.OS !== 'web') {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                }
                setShowCreateModal(true);
              }}
            >
              <LinearGradient
                colors={['rgba(255, 255, 255, 0.25)', 'rgba(255, 255, 255, 0.15)']}
                style={styles.createButtonGradient}
              >
                <Ionicons name="add" size={28} color="#fff" />
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Stats Row */}
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{groups.length}</Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>
                {groups.filter((g) => g.is_member).length}
              </Text>
              <Text style={styles.statLabel}>Joined</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>
                {groups.filter((g) => g.unread_count > 0).length}
              </Text>
              <Text style={styles.statLabel}>Unread</Text>
            </View>
          </View>
        </Animated.View>

        {/* Decorative Elements */}
        <View style={styles.decorativeElements}>
          <View style={styles.floatingCircle1} />
          <View style={styles.floatingCircle2} />
        </View>
      </LinearGradient>

      {/* Modern Tabs with Glassmorphism */}
      <Animated.View entering={FadeInDown.duration(600).delay(200)} style={styles.tabsContainer}>
        <BlurView intensity={80} tint="light" style={styles.tabsBlur}>
          <View style={styles.tabs}>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'discover' && styles.activeTab]}
              onPress={() => handleTabChange('discover')}
              activeOpacity={0.7}
            >
              {activeTab === 'discover' && (
                <LinearGradient
                  colors={["#0f766e", "#1db584", "#14b8a6"]}
                  style={styles.activeTabGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                />
              )}
              <Ionicons
                name="compass"
                size={18}
                color={activeTab === 'discover' ? '#fff' : '#6b7280'}
                style={styles.tabIcon}
              />
              <Text style={[styles.tabText, activeTab === 'discover' && styles.activeTabText]}>
                Discover
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'myGroups' && styles.activeTab]}
              onPress={() => handleTabChange('myGroups')}
              activeOpacity={0.7}
            >
              {activeTab === 'myGroups' && (
                <LinearGradient
                  colors={["#0f766e", "#1db584", "#14b8a6"]}
                  style={styles.activeTabGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                />
              )}
              <Ionicons
                name="people"
                size={18}
                color={activeTab === 'myGroups' ? '#fff' : '#6b7280'}
                style={styles.tabIcon}
              />
              <Text style={[styles.tabText, activeTab === 'myGroups' && styles.activeTabText]}>
                My Groups
              </Text>
            </TouchableOpacity>
          </View>
        </BlurView>
      </Animated.View>

      {/* Type Filters */}
      <Animated.View entering={FadeInRight.duration(600).delay(300)}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.typeFilters}
          contentContainerStyle={styles.typeFiltersContent}
        >
          {(['all', 'hotel', 'city', 'interest'] as GroupType[]).map((type, index) => (
            <TouchableOpacity
              key={type}
              style={[
                styles.typeFilter,
                selectedType === type && styles.typeFilterActive,
              ]}
              onPress={() => {
                if (Platform.OS !== 'web') {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }
                setSelectedType(type);
              }}
              activeOpacity={0.7}
            >
              {selectedType === type && (
                <LinearGradient
                  colors={type === 'all' ? ['#6b7280', '#4b5563'] : getGroupGradient(type)}
                  style={styles.typeFilterGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                />
              )}
              <Text
                style={[
                  styles.typeFilterText,
                  selectedType === type && styles.typeFilterTextActive,
                ]}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </Animated.View>

      {/* Groups List */}
      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.groupsList}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#f59e0b"
            colors={['#f59e0b']}
          />
        }
      >
        {groups.length === 0 ? (
          <Animated.View entering={FadeInUp.duration(600).delay(400)}>
            <View style={styles.emptyCard}>
              <LinearGradient
                colors={['rgba(245, 158, 11, 0.1)', 'rgba(217, 119, 6, 0.05)']}
                style={styles.emptyGradient}
              >
                <View style={styles.emptyIconContainer}>
                  <LinearGradient
                    colors={['#1db584', '#16a085']}
                    style={styles.emptyIconGradient}
                  >
                    <Ionicons name="people-outline" size={48} color="#fff" />
                  </LinearGradient>
                </View>
                <Text style={styles.emptyTitle}>
                  {activeTab === 'myGroups' ? 'No groups yet' : 'No groups found'}
                </Text>
                <Text style={styles.emptyText}>
                  {activeTab === 'myGroups'
                    ? 'Join groups to connect with travelers'
                    : 'Try adjusting your filters'}
                </Text>
              </LinearGradient>
            </View>
          </Animated.View>
        ) : (
          groups.map((group, index) => (
            <ModernGroupCard
              key={group.id}
              group={group}
              delay={400 + index * 100}
              getGroupIcon={getGroupIcon}
              getGroupGradient={getGroupGradient}
              onJoin={() => handleJoinGroup(group.id)}
            />
          ))
        )}
      </ScrollView>

      {/* Create Group Modal */}
      <CreateGroupModal
        visible={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={() => {
          setShowCreateModal(false);
          fetchGroups();
        }}
      />
    </View>
  );
}

// Modern Group Card Component
function ModernGroupCard({
  group,
  delay,
  getGroupIcon,
  getGroupGradient,
  onJoin,
}: {
  group: Group;
  delay: number;
  getGroupIcon: (type: string) => string;
  getGroupGradient: (type: string) => string[];
  onJoin: () => void;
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
    router.push(`/group/${group.id}`);
  };

  return (
    <Animated.View entering={FadeInUp.duration(600).delay(delay)}>
      <TouchableOpacity
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.9}
      >
        <Animated.View style={[styles.modernGroupCard, animatedStyle]}>
          <View style={styles.groupCardContent}>
            {/* Icon with Gradient */}
            <View style={styles.groupIconContainer}>
              <LinearGradient
                colors={getGroupGradient(group.group_type)}
                style={styles.groupIconGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Ionicons name={getGroupIcon(group.group_type) as any} size={28} color="#fff" />
              </LinearGradient>
            </View>

            {/* Group Info */}
            <View style={styles.groupInfo}>
              <View style={styles.groupHeader}>
                <Text style={styles.groupName} numberOfLines={1}>
                  {group.name}
                </Text>
                {group.is_member && (
                  <View style={styles.memberBadgeContainer}>
                    <LinearGradient
                      colors={['#10b981', '#059669']}
                      style={styles.memberBadge}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                    >
                      <Ionicons name="checkmark-circle" size={14} color="#fff" />
                    </LinearGradient>
                  </View>
                )}
              </View>

              {group.description && (
                <Text style={styles.groupDescription} numberOfLines={2}>
                  {group.description}
                </Text>
              )}

              <View style={styles.groupMeta}>
                {group.hotel && (
                  <View style={styles.metaBadge}>
                    <Ionicons name="business" size={12} color="#6b7280" />
                    <Text style={styles.metaText} numberOfLines={1}>
                      {group.hotel.name}
                    </Text>
                  </View>
                )}

                {group.destination && (
                  <View style={styles.metaBadge}>
                    <Ionicons name="location" size={12} color="#6b7280" />
                    <Text style={styles.metaText}>{group.destination}</Text>
                  </View>
                )}
              </View>

              <View style={styles.groupFooter}>
                <View style={styles.typePill}>
                  <LinearGradient
                    colors={[...getGroupGradient(group.group_type), getGroupGradient(group.group_type)[1]]}
                    style={styles.typePillGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <Text style={styles.typePillText}>
                      {group.group_type}
                    </Text>
                  </LinearGradient>
                </View>

                <View style={styles.memberCount}>
                  <Ionicons name="people" size={14} color="#6b7280" />
                  <Text style={styles.memberCountText}>
                    {group.current_member_count}/{group.max_members}
                  </Text>
                </View>

                {group.unread_count > 0 && (
                  <View style={styles.unreadBadgeContainer}>
                    <LinearGradient colors={['#ef4444', '#dc2626']} style={styles.unreadBadge}>
                      <Text style={styles.unreadCount}>{group.unread_count}</Text>
                    </LinearGradient>
                  </View>
                )}
              </View>
            </View>

            {/* Right Side */}
            <View style={styles.groupRight}>
              {!group.is_member ? (
                <TouchableOpacity
                  style={styles.joinButtonContainer}
                  onPress={(e) => {
                    e.stopPropagation();
                    if (Platform.OS !== 'web') {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    }
                    onJoin();
                  }}
                  activeOpacity={0.7}
                >
                  <LinearGradient
                    colors={['#f59e0b', '#d97706']}
                    style={styles.joinButton}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <Ionicons name="add" size={22} color="#fff" />
                  </LinearGradient>
                </TouchableOpacity>
              ) : (
                <View style={styles.chevronContainer}>
                  <LinearGradient
                    colors={['rgba(245, 158, 11, 0.1)', 'rgba(217, 119, 6, 0.1)']}
                    style={styles.chevronGradient}
                  >
                    <Ionicons name="chevron-forward" size={18} color="#f59e0b" />
                  </LinearGradient>
                </View>
              )}
            </View>
          </View>
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  );
}

// Create Group Modal Component
function CreateGroupModal({
  visible,
  onClose,
  onSuccess,
}: {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    group_type: 'interest' as 'hotel' | 'city' | 'interest',
    destination: '',
    is_public: true,
    max_members: 50,
  });
  const [creating, setCreating] = useState(false);

  const handleCreate = async () => {
    if (!formData.name.trim()) {
      Alert.alert('Error', 'Please enter a group name');
      return;
    }

    try {
      setCreating(true);
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
      await groupService.createGroup({
        name: formData.name,
        description: formData.description || undefined,
        group_type: formData.group_type,
        destination: formData.destination || undefined,
        is_public: formData.is_public,
        max_members: formData.max_members,
      });

      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      Alert.alert('Success', 'Group created successfully!');
      onSuccess();
      setFormData({
        name: '',
        description: '',
        group_type: 'interest',
        destination: '',
        is_public: true,
        max_members: 50,
      });
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setCreating(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {/* Modal Header with Gradient */}
          <LinearGradient
            colors={['#1db584', '#16a085']}
            style={styles.modalHeader}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.modalTitle}>Create Group</Text>
            <TouchableOpacity
              onPress={onClose}
              style={styles.modalCloseButton}
            >
              <Ionicons name="close" size={28} color="#fff" />
            </TouchableOpacity>
          </LinearGradient>

          <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Group Name *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Enter group name"
                placeholderTextColor="#9ca3af"
                value={formData.name}
                onChangeText={(text) => setFormData({ ...formData, name: text })}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Description</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                placeholder="What's this group about?"
                placeholderTextColor="#9ca3af"
                value={formData.description}
                onChangeText={(text) => setFormData({ ...formData, description: text })}
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Group Type</Text>
              <View style={styles.typeOptions}>
                {(['hotel', 'city', 'interest'] as const).map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.typeOption,
                      formData.group_type === type && styles.typeOptionActive,
                    ]}
                    onPress={() => {
                      if (Platform.OS !== 'web') {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      }
                      setFormData({ ...formData, group_type: type });
                    }}
                    activeOpacity={0.7}
                  >
                    {formData.group_type === type && (
                      <LinearGradient
                        colors={['#1db584', '#16a085']}
                        style={styles.typeOptionGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                      />
                    )}
                    <Text
                      style={[
                        styles.typeOptionText,
                        formData.group_type === type && styles.typeOptionTextActive,
                      ]}
                    >
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Destination (Optional)</Text>
              <TextInput
                style={styles.textInput}
                placeholder="e.g., Bangkok, Thailand"
                placeholderTextColor="#9ca3af"
                value={formData.destination}
                onChangeText={(text) => setFormData({ ...formData, destination: text })}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Max Members</Text>
              <TextInput
                style={styles.textInput}
                keyboardType="number-pad"
                placeholder="50"
                placeholderTextColor="#9ca3af"
                value={formData.max_members.toString()}
                onChangeText={(text) =>
                  setFormData({ ...formData, max_members: parseInt(text) || 50 })
                }
              />
            </View>
          </ScrollView>

          <View style={styles.modalFooter}>
            <TouchableOpacity
              style={styles.cancelButtonContainer}
              onPress={onClose}
              disabled={creating}
              activeOpacity={0.7}
            >
              <View style={styles.cancelButton}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.createModalButtonContainer}
              onPress={handleCreate}
              disabled={creating}
              activeOpacity={0.9}
            >
              <LinearGradient
                colors={['#1db584', '#16a085']}
                style={styles.createModalButton}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                {creating ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Ionicons name="add-circle" size={20} color="#fff" />
                    <Text style={styles.createModalButtonText}>Create Group</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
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
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingLeft: 14,
    paddingRight: 14,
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
  createButton: {
    borderRadius: 22,
    overflow: 'hidden',
  },
  createButtonGradient: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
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
  tabsContainer: {
    marginTop: -20,
    paddingHorizontal: 20,
    marginBottom: 16,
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
    shadowColor: '#f59e0b',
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
  typeFilters: {
    maxHeight: 50,
    paddingHorizontal: 20,
  },
  typeFiltersContent: {
    gap: 10,
    paddingVertical: 8,
  },
  typeFilter: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    position: 'relative',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  typeFilterActive: {
    borderColor: 'transparent',
    shadowColor: '#f59e0b',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  typeFilterGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  typeFilterText: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '600',
    zIndex: 1,
  },
  typeFilterTextActive: {
    color: '#fff',
    fontWeight: '700',
  },
  content: {
    flex: 1,
  },
  groupsList: {
    padding: 20,
    paddingBottom: 120,
  },
  modernGroupCard: {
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
  groupCardContent: {
    flexDirection: 'row',
    padding: 16,
    alignItems: 'flex-start',
  },
  groupIconContainer: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  groupIconGradient: {
    width: 56,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
  },
  groupInfo: {
    flex: 1,
    marginLeft: 14,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  groupName: {
    fontSize: 17,
    fontWeight: '800',
    color: '#111827',
    flex: 1,
    letterSpacing: -0.3,
  },
  memberBadgeContainer: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  memberBadge: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  groupDescription: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 10,
    lineHeight: 20,
  },
  groupMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  metaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '600',
  },
  groupFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  typePill: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  typePillGradient: {
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  typePillText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#fff',
    textTransform: 'capitalize',
  },
  memberCount: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    gap: 4,
  },
  memberCountText: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '700',
  },
  unreadBadgeContainer: {
    borderRadius: 10,
    overflow: 'hidden',
  },
  unreadBadge: {
    minWidth: 24,
    height: 24,
    paddingHorizontal: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  unreadCount: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '800',
  },
  groupRight: {
    marginLeft: 12,
    justifyContent: 'center',
  },
  joinButtonContainer: {
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#f59e0b',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  joinButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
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
    marginHorizontal: 0,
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
    borderRadius: 50,
    overflow: 'hidden',
    shadowColor: '#f59e0b',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  emptyIconGradient: {
    width: 100,
    height: 100,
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
    lineHeight: 22,
    fontWeight: '500',
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '90%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: -0.5,
  },
  modalCloseButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBody: {
    padding: 24,
    paddingTop: 16,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 10,
    letterSpacing: -0.2,
  },
  textInput: {
    backgroundColor: '#f9fafb',
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#111827',
    fontWeight: '500',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
    paddingTop: 14,
  },
  typeOptions: {
    flexDirection: 'row',
    gap: 10,
  },
  typeOption: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    backgroundColor: '#fff',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  typeOptionActive: {
    borderColor: 'transparent',
    shadowColor: '#f59e0b',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  typeOptionGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  typeOptionText: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '600',
    zIndex: 1,
  },
  typeOptionTextActive: {
    color: '#fff',
    fontWeight: '800',
  },
  modalFooter: {
    flexDirection: 'row',
    gap: 12,
    padding: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  cancelButtonContainer: {
    flex: 1,
    borderRadius: 14,
    overflow: 'hidden',
  },
  cancelButton: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#6b7280',
  },
  createModalButtonContainer: {
    flex: 1,
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#f59e0b',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  createModalButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    gap: 8,
  },
  createModalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
});