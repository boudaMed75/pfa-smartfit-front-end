import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/context/theme';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { workoutStore } from '@/store/workoutStore';
import { activityService } from '@/api-service/sportif/activity-service/activityService';
import { WeightliftingActivityRequestDTO, ActivityStatus } from '@/models/activity';

export default function FinishWorkoutScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  
  const rawDuration = params.duration ? (Array.isArray(params.duration) ? params.duration[0] : params.duration) : undefined;
  const durationSec = rawDuration ? parseInt(rawDuration.toString(), 10) : 1620; // 27m par défaut si non fourni
  const durationLabel = (() => {
    const h = Math.floor(durationSec / 3600);
    const m = Math.floor((durationSec % 3600) / 60);
    const s = durationSec % 60;
    if (h > 0) return `${h}h ${m}m ${s}s`;
    if (m > 0) return `${m}m ${s}s`;
    return `${s}s`;
  })();

  const rawStartTime = params.startTime ? (Array.isArray(params.startTime) ? params.startTime[0] : params.startTime) : undefined;
  const rawEndTime = params.endTime ? (Array.isArray(params.endTime) ? params.endTime[0] : params.endTime) : undefined;
  const capturedStartTime = rawStartTime ? new Date(rawStartTime.toString()).toISOString() : new Date(Date.now() - durationSec * 1000).toISOString();
  const capturedEndTime = rawEndTime ? new Date(rawEndTime.toString()).toISOString() : new Date().toISOString();

  const rawVolume = params.volume ? (Array.isArray(params.volume) ? params.volume[0] : params.volume) : undefined;
  const totalVolume = rawVolume ? parseFloat(rawVolume.toString()) : (() => {
    let vol = 0;
    const exs = workoutStore.getExercises();
    exs.forEach(e => {
      e.sets.forEach(s => {
        if (s.done) {
          vol += (parseFloat(s.kg) || 0) * (parseInt(s.reps) || 0);
        }
      });
    });
    return vol;
  })();

  const captureDate = new Date(capturedStartTime);
  const dateLabel = `${captureDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })} à ${captureDate.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;

  const [workoutTitle, setWorkoutTitle] = useState('Morning Workout');
  const [workoutNotes, setWorkoutNotes] = useState('');
  const [postToStrava, setPostToStrava] = useState(true);
  const [postToHealthConnect, setPostToHealthConnect] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const exs = workoutStore.getExercises();
      
      // Construction du payload pour l'API
      const payload: WeightliftingActivityRequestDTO = {
        title: workoutTitle || 'Workout',
        description: workoutNotes,
        startTime: capturedStartTime,
        endTime: capturedEndTime,
        status: ActivityStatus.COMPLETED,
        totalVolumeKg: Math.round(totalVolume),
        programmeId: params.programmeId ? Number(params.programmeId) : undefined,
        exercises: exs.map(e => {
          const doneSets = e.sets.filter(s => s.done);
          return {
            exerciseDbId: Number(e.exercise.id),
            name: e.exercise.title,
            gifUrl: e.exercise.image,
            sets: doneSets.map((s, idx) => ({
              setOrder: idx + 1,
              weight: parseFloat(s.kg) || 0,
              reps: parseInt(s.reps) || 0,
              isPersonalRecord: false,
            }))
          };
        }).filter(e => e.sets && e.sets.length > 0)
      };

      // Appel de l'API
      await activityService.createWeightlifting(payload);
      
      // Nettoyage et redirection
      workoutStore.clearSession();
      router.dismissAll?.();
      router.replace('/(tabs)/activity');
    } catch (err) {
      console.error("Failed to save workout:", err);
      Alert.alert('Error', 'Could not save the workout to the database.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDiscard = () => {
    Alert.alert(
      'Discard Workout',
      'Are you sure you want to discard this workout? All progress will be lost.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Discard', style: 'destructive', onPress: () => {
          workoutStore.clearSession();
          router.dismissAll?.();
          router.replace('/(tabs)/workout');
        }},
      ]
    );
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      {/* Header */}
      <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
        >
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Finish Workout</Text>
      </Animated.View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.delay(200).duration(400)}>
          {/* Workout Title Input */}
          <TextInput
            style={styles.input}
            value={workoutTitle}
            onChangeText={setWorkoutTitle}
            placeholder="Workout title"
            placeholderTextColor={colors.textMuted}
          />

          {/* Workout Notes Textarea */}
          <TextInput
            style={styles.textarea}
            value={workoutNotes}
            onChangeText={setWorkoutNotes}
            placeholder="How'd it go? Share more about your workout."
            placeholderTextColor={colors.textMuted}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />

          {/* Media Upload Zone */}
          <TouchableOpacity style={styles.mediaUploadZone}>
            <MaterialCommunityIcons
              name="camera-plus-outline"
              size={36}
              color={colors.primary}
            />
            <Text style={styles.mediaUploadLabel}>Add Photos/Videos</Text>
          </TouchableOpacity>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(300).duration(400)}>
          {/* Date Dropdown */}
          <TouchableOpacity style={styles.dropdownRow}>
            <MaterialCommunityIcons name="calendar" size={20} color={colors.text} />
            <Text style={styles.dropdownLabel}>{dateLabel}</Text>
            <MaterialCommunityIcons name="chevron-down" size={20} color={colors.text} style={styles.dropdownArrow} />
          </TouchableOpacity>

          {/* Duration Dropdown */}
          <TouchableOpacity style={styles.dropdownRow}>
            <Ionicons name="time-outline" size={20} color={colors.text} />
            <Text style={styles.dropdownLabel}>{durationLabel}</Text>
            <MaterialCommunityIcons name="chevron-down" size={20} color={colors.text} style={styles.dropdownArrow} />
          </TouchableOpacity>

          {/* Volume Row */}
          <View style={styles.dropdownRow}>
            <MaterialCommunityIcons name="weight-kilogram" size={20} color={colors.text} />
            <Text style={styles.dropdownLabel}>{Math.round(totalVolume)} kg volume total</Text>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(400).duration(400)}>
          {/* Integrations Section */}
          <Text style={styles.sectionTitle}>Integrations</Text>

          {/* Strava Toggle */}
          <View style={styles.toggleRow}>
            <View style={styles.stravaIcon}>
              <MaterialCommunityIcons name="run" size={20} color="#FFFFFF" />
            </View>
            <Text style={styles.toggleLabel}>Post to Strava</Text>
            <Switch
              value={postToStrava}
              onValueChange={setPostToStrava}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={'#FFFFFF'}
              style={styles.toggle}
            />
          </View>

          {/* Health Connect Toggle */}
          <View style={styles.toggleRow}>
            <View style={styles.healthIcon}>
              <MaterialCommunityIcons name="heart-pulse" size={20} color={colors.primary} />
            </View>
            <Text style={styles.toggleLabel}>Post to Health Connect</Text>
            <Switch
              value={postToHealthConnect}
              onValueChange={setPostToHealthConnect}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.textMuted}
              style={styles.toggle}
            />
          </View>

          {/* Discard Button */}
          <TouchableOpacity
            style={styles.discardBtn}
            onPress={handleDiscard}
          >
            <Text style={styles.discardText}>Discard Workout</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Bottom spacing for fixed footer */}
        <View style={{ height: 80 }} />
      </ScrollView>

      {/* Fixed Footer - Save Button */}
      <Animated.View entering={FadeInDown.delay(500).duration(400)} style={styles.footer}>
        <TouchableOpacity
          style={[styles.saveBtn, isSaving && { opacity: 0.7 }]}
          onPress={handleSave}
          activeOpacity={0.85}
          disabled={isSaving}
        >
          {isSaving ? (
            <ActivityIndicator color={colors.background} />
          ) : (
            <Text style={styles.saveBtnText}>Save</Text>
          )}
        </TouchableOpacity>
      </Animated.View>
    </SafeAreaView>
  );
}

const makeStyles = (colors: any) => StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text,
    marginLeft: 12,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  input: {
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 8,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    fontSize: 16,
    color: colors.text,
  },
  textarea: {
    marginHorizontal: 16,
    marginBottom: 8,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    fontSize: 15,
    color: colors.text,
    minHeight: 80,
  },
  mediaUploadZone: {
    marginHorizontal: 16,
    marginVertical: 8,
    paddingVertical: 40,
    borderWidth: 2,
    borderColor: colors.primary,
    borderStyle: 'dashed',
    borderRadius: 12,
    backgroundColor: colors.backgroundSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mediaUploadLabel: {
    color: colors.primary,
    fontSize: 16,
    marginTop: 8,
  },
  dropdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginVertical: 4,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
  },
  dropdownLabel: {
    flex: 1,
    marginLeft: 12,
    fontSize: 15,
    color: colors.text,
  },
  dropdownArrow: {
    marginLeft: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginVertical: 4,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
  },
  stravaIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#FC4C02',
    justifyContent: 'center',
    alignItems: 'center',
  },
  healthIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: colors.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  toggleLabel: {
    flex: 1,
    marginLeft: 12,
    fontSize: 15,
    color: colors.text,
  },
  toggle: {
    marginLeft: 8,
  },
  discardBtn: {
    marginHorizontal: 16,
    marginTop: 24,
    alignItems: 'center',
  },
  discardText: {
    color: '#FF4444',
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: colors.background,
  },
  saveBtn: {
    backgroundColor: colors.text,
    borderRadius: 50,
    paddingVertical: 16,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  saveBtnText: {
    color: colors.background,
    fontSize: 18,
    fontWeight: 'bold',
  },
});
