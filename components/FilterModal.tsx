import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Switch,
  Platform,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import Slider from '@react-native-community/slider';
import Animated, {
  FadeIn,
  FadeOut,
  SlideInDown,
  SlideOutDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

const { width } = Dimensions.get('window');

interface FilterModalProps {
  visible: boolean;
  onClose: () => void;
  filters: {
    sameHotel: boolean;
    sameCity: boolean;
    maxDistance: number | null;
  };
  onApplyFilters: (filters: any) => void;
}

export function FilterModal({ visible, onClose, filters, onApplyFilters }: FilterModalProps) {
  const [localFilters, setLocalFilters] = useState(filters);

  const handleApply = () => {
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    onApplyFilters(localFilters);
    onClose();
  };

  const handleReset = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    setLocalFilters({
      sameHotel: false,
      sameCity: true,
      maxDistance: null,
    });
  };

  const handleToggle = (key: 'sameHotel' | 'sameCity', value: boolean) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setLocalFilters({ ...localFilters, [key]: value });
  };

  const handleQuickFilter = (maxDistance: number | null, sameHotel?: boolean) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    const updates: any = { maxDistance };
    if (sameHotel !== undefined) {
      updates.sameHotel = sameHotel;
    }
    setLocalFilters({ ...localFilters, ...updates });
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Animated.View 
        entering={FadeIn.duration(200)} 
        exiting={FadeOut.duration(200)}
        style={styles.modalOverlay}
      >
        <BlurView intensity={50} tint="dark" style={styles.blurView}>
          <TouchableOpacity 
            style={styles.backdrop} 
            activeOpacity={1}
            onPress={onClose}
          />

          <Animated.View 
            entering={SlideInDown.duration(400).springify()} 
            exiting={SlideOutDown.duration(300)}
            style={styles.modalContent}
          >
            {/* Drag Indicator */}
            <View style={styles.dragIndicatorContainer}>
              <View style={styles.dragIndicator} />
            </View>

            {/* Header */}
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Filters</Text>
                <Text style={styles.modalSubtitle}>Customize your discovery</Text>
              </View>
              <TouchableOpacity 
                onPress={onClose} 
                style={styles.closeButton}
                activeOpacity={0.8}
              >
                <View style={styles.closeButtonInner}>
                  <Ionicons name="close" size={24} color="#6b7280" />
                </View>
              </TouchableOpacity>
            </View>

            {/* Content */}
            <ScrollView 
              style={styles.modalBody} 
              showsVerticalScrollIndicator={false}
              bounces={true}
            >
              {/* Location Filters */}
              <View style={styles.filterSection}>
                <View style={styles.sectionTitleContainer}>
                  <Ionicons name="location" size={20} color="#1db584" />
                  <Text style={styles.sectionTitle}>Location Preferences</Text>
                </View>

                <View style={styles.filterCard}>
                  <View style={styles.filterItem}>
                    <View style={styles.filterInfo}>
                      <View style={styles.filterLabelRow}>
                        <Ionicons name="business" size={18} color="#111827" />
                        <Text style={styles.filterLabel}>Same Hotel</Text>
                      </View>
                      <Text style={styles.filterDescription}>
                        Only show travelers staying at your hotel
                      </Text>
                    </View>
                    <Switch
                      value={localFilters.sameHotel}
                      onValueChange={(value) => handleToggle('sameHotel', value)}
                      trackColor={{ false: '#e5e7eb', true: '#86efac' }}
                      thumbColor={localFilters.sameHotel ? '#10b981' : '#f9fafb'}
                      ios_backgroundColor="#e5e7eb"
                    />
                  </View>

                  <View style={styles.divider} />

                  <View style={styles.filterItem}>
                    <View style={styles.filterInfo}>
                      <View style={styles.filterLabelRow}>
                        <Ionicons name="map" size={18} color="#111827" />
                        <Text style={styles.filterLabel}>Same City</Text>
                      </View>
                      <Text style={styles.filterDescription}>
                        Show travelers in your destination city
                      </Text>
                    </View>
                    <Switch
                      value={localFilters.sameCity}
                      onValueChange={(value) => handleToggle('sameCity', value)}
                      trackColor={{ false: '#e5e7eb', true: '#86efac' }}
                      thumbColor={localFilters.sameCity ? '#10b981' : '#f9fafb'}
                      ios_backgroundColor="#e5e7eb"
                    />
                  </View>
                </View>
              </View>

              {/* Distance Filter */}
              <View style={styles.filterSection}>
                <View style={styles.sectionTitleContainer}>
                  <Ionicons name="navigate" size={20} color="#3b82f6" />
                  <Text style={styles.sectionTitle}>Maximum Distance</Text>
                </View>

                <View style={styles.filterCard}>
                  <View style={styles.distanceDisplay}>
                    <LinearGradient
                      colors={['#3b82f6', '#2563eb']}
                      style={styles.distanceValueContainer}
                    >
                      <Text style={styles.distanceValue}>
                        {localFilters.maxDistance || 50}
                      </Text>
                      <Text style={styles.distanceUnit}>km</Text>
                    </LinearGradient>
                  </View>

                  <Slider
                    style={styles.slider}
                    minimumValue={1}
                    maximumValue={100}
                    step={1}
                    value={localFilters.maxDistance || 50}
                    onValueChange={(value) => {
                      setLocalFilters({ ...localFilters, maxDistance: value });
                    }}
                    onSlidingComplete={() => {
                      if (Platform.OS !== 'web') {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      }
                    }}
                    minimumTrackTintColor="#3b82f6"
                    maximumTrackTintColor="#e5e7eb"
                    thumbTintColor="#3b82f6"
                  />

                  <View style={styles.sliderLabels}>
                    <Text style={styles.sliderLabel}>1 km</Text>
                    <Text style={styles.sliderLabel}>100 km</Text>
                  </View>
                </View>
              </View>

              {/* Quick Filters */}
              <View style={styles.filterSection}>
                <View style={styles.sectionTitleContainer}>
                  <Ionicons name="flash" size={20} color="#f59e0b" />
                  <Text style={styles.sectionTitle}>Quick Filters</Text>
                </View>

                <View style={styles.quickFiltersGrid}>
                  <QuickFilterButton
                    icon="business"
                    label="Same Hotel"
                    color="#10b981"
                    gradient={['#10b981', '#059669']}
                    isActive={localFilters.sameHotel}
                    onPress={() => handleQuickFilter(localFilters.maxDistance, !localFilters.sameHotel)}
                  />

                  <QuickFilterButton
                    icon="location"
                    label="Nearby"
                    sublabel="Within 10km"
                    color="#3b82f6"
                    gradient={['#3b82f6', '#2563eb']}
                    isActive={localFilters.maxDistance === 10}
                    onPress={() => handleQuickFilter(10)}
                  />

                  <QuickFilterButton
                    icon="navigate"
                    label="Medium"
                    sublabel="Within 30km"
                    color="#8b5cf6"
                    gradient={['#8b5cf6', '#7c3aed']}
                    isActive={localFilters.maxDistance === 30}
                    onPress={() => handleQuickFilter(30)}
                  />

                  <QuickFilterButton
                    icon="map"
                    label="Far"
                    sublabel="Within 50km"
                    color="#f59e0b"
                    gradient={['#f59e0b', '#d97706']}
                    isActive={localFilters.maxDistance === 50}
                    onPress={() => handleQuickFilter(50)}
                  />
                </View>
              </View>

              {/* Active Filters Summary */}
              {(localFilters.sameHotel || localFilters.maxDistance) && (
                <View style={styles.filterSection}>
                  <View style={styles.summaryCard}>
                    <View style={styles.summaryHeader}>
                      <Ionicons name="checkmark-circle" size={20} color="#10b981" />
                      <Text style={styles.summaryTitle}>Active Filters</Text>
                    </View>
                    <View style={styles.summaryItems}>
                      {localFilters.sameHotel && (
                        <View style={styles.summaryItem}>
                          <Ionicons name="business" size={14} color="#6b7280" />
                          <Text style={styles.summaryText}>Same Hotel</Text>
                        </View>
                      )}
                      {localFilters.maxDistance && (
                        <View style={styles.summaryItem}>
                          <Ionicons name="location" size={14} color="#6b7280" />
                          <Text style={styles.summaryText}>Within {localFilters.maxDistance}km</Text>
                        </View>
                      )}
                    </View>
                  </View>
                </View>
              )}
            </ScrollView>

            {/* Footer */}
            <View style={styles.modalFooter}>
              <TouchableOpacity 
                onPress={handleReset} 
                style={styles.resetButton}
                activeOpacity={0.8}
              >
                <View style={styles.resetButtonInner}>
                  <Ionicons name="refresh" size={18} color="#6b7280" />
                  <Text style={styles.resetButtonText}>Reset</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity 
                onPress={handleApply} 
                style={styles.applyButton}
                activeOpacity={0.9}
              >
                <LinearGradient
                  colors={['#1db584', '#16a085']}
                  style={styles.applyButtonGradient}
                >
                  <Ionicons name="checkmark" size={20} color="#fff" />
                  <Text style={styles.applyButtonText}>Apply Filters</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </BlurView>
      </Animated.View>
    </Modal>
  );
}

// Quick Filter Button Component
function QuickFilterButton({
  icon,
  label,
  sublabel,
  color,
  gradient,
  isActive,
  onPress,
}: {
  icon: string;
  label: string;
  sublabel?: string;
  color: string;
  gradient: string[];
  isActive: boolean;
  onPress: () => void;
}) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.95);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={0.9}
      style={styles.quickFilterButton}
    >
      <Animated.View style={[styles.quickFilterInner, animatedStyle]}>
        {isActive ? (
          <LinearGradient colors={gradient} style={styles.quickFilterActive}>
            <Ionicons name={icon as any} size={24} color="#fff" />
            <Text style={styles.quickFilterLabelActive}>{label}</Text>
            {sublabel && <Text style={styles.quickFilterSublabelActive}>{sublabel}</Text>}
          </LinearGradient>
        ) : (
          <View style={styles.quickFilterInactive}>
            <Ionicons name={icon as any} size={24} color={color} />
            <Text style={[styles.quickFilterLabel, { color }]}>{label}</Text>
            {sublabel && <Text style={styles.quickFilterSublabel}>{sublabel}</Text>}
          </View>
        )}
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
  },
  blurView: {
    flex: 1,
  },
  backdrop: {
    flex: 1,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    maxHeight: '90%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 10,
  },
  dragIndicatorContainer: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  dragIndicator: {
    width: 40,
    height: 4,
    backgroundColor: '#d1d5db',
    borderRadius: 2,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  modalTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#111827',
    letterSpacing: -0.5,
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
    fontWeight: '500',
  },
  closeButton: {
    padding: 4,
  },
  closeButtonInner: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBody: {
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  filterSection: {
    marginBottom: 28,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
  },
  filterCard: {
    backgroundColor: '#f9fafb',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  filterItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  filterInfo: {
    flex: 1,
    marginRight: 16,
  },
  filterLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  filterLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  filterDescription: {
    fontSize: 13,
    color: '#6b7280',
    lineHeight: 18,
  },
  divider: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginVertical: 12,
  },
  distanceDisplay: {
    alignItems: 'center',
    marginBottom: 16,
  },
  distanceValueContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 16,
    gap: 4,
  },
  distanceValue: {
    fontSize: 36,
    fontWeight: '800',
    color: '#fff',
  },
  distanceUnit: {
    fontSize: 18,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.8)',
  },
  slider: {
    width: '100%',
    height: 40,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  sliderLabel: {
    fontSize: 12,
    color: '#9ca3af',
    fontWeight: '500',
  },
  quickFiltersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  quickFilterButton: {
    width: (width - 72) / 2,
  },
  quickFilterInner: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  quickFilterActive: {
    padding: 16,
    alignItems: 'center',
    gap: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  quickFilterInactive: {
    padding: 16,
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    gap: 4,
  },
  quickFilterLabelActive: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
  quickFilterSublabelActive: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.8)',
  },
  quickFilterLabel: {
    fontSize: 14,
    fontWeight: '700',
  },
  quickFilterSublabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#9ca3af',
  },
  summaryCard: {
    backgroundColor: '#ecfdf5',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#a7f3d0',
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  summaryTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#047857',
  },
  summaryItems: {
    gap: 8,
  },
  summaryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  summaryText: {
    fontSize: 14,
    color: '#059669',
    fontWeight: '600',
  },
  modalFooter: {
    flexDirection: 'row',
    gap: 12,
    padding: 24,
    paddingBottom: Platform.OS === 'ios' ? 34 : 24,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    backgroundColor: '#fff',
  },
  resetButton: {
    flex: 1,
  },
  resetButtonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    backgroundColor: '#f3f4f6',
    gap: 8,
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#6b7280',
  },
  applyButton: {
    flex: 2,
    borderRadius: 16,
    shadowColor: '#1db584',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  applyButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    gap: 8,
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
});