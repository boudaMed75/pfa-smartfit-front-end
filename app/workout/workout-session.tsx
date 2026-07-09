import { SessionExercise, WorkoutSet, workoutStore } from '@/store/workoutStore';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Href, useRouter, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView, Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/context/theme';
import Animated, { FadeInDown } from 'react-native-reanimated';

function formatTime(s: number) {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60).toString().padStart(2, '0');
  const sec = (s % 60).toString().padStart(2, '0');
  return `${h}:${m}:${sec}`;
}

function formatVolume(v: number) {
  if (v === 0) return '0';
  return v.toLocaleString('fr-FR');
}

function computeStats(exs: SessionExercise[]) {
  let vol = 0, sets = 0;
  for (const se of exs)
    for (const st of se.sets)
      if (st.done) { vol += (parseFloat(st.kg) || 0) * (parseFloat(st.reps) || 0); sets++; }
  return { vol, sets };
}

// ── Set Row ───────────────────────────────────────────────────────────────────
function SetRow({ exerciseId, set, index, colors }: { exerciseId: string; set: WorkoutSet; index: number; colors: any }) {
  const rS = makeSetStyles(colors);
  return (
    <Animated.View entering={FadeInDown.delay(index * 50).duration(300)} style={[rS.row, set.done && rS.rowDone]}>
      <Text style={rS.num}>{index + 1}</Text>
      <Text style={rS.prev} numberOfLines={1}>{set.previous || '—'}</Text>
      <TextInput
        style={rS.input} value={set.kg} keyboardType="numeric" selectTextOnFocus
        placeholder="0" placeholderTextColor={colors.textMuted}
        onChangeText={v => workoutStore.updateSet(exerciseId, set.id, 'kg', v)}
      />
      <TextInput
        style={rS.input} value={set.reps} keyboardType="numeric" selectTextOnFocus
        placeholder="0" placeholderTextColor={colors.textMuted}
        onChangeText={v => workoutStore.updateSet(exerciseId, set.id, 'reps', v)}
      />
      <TouchableOpacity
        style={[rS.check, set.done && rS.checkDone]}
        onPress={() => workoutStore.toggleSetDone(exerciseId, set.id)}
      >
        <Ionicons name="checkmark" size={16} color={set.done ? colors.background : colors.textMuted} />
      </TouchableOpacity>
    </Animated.View>
  );
}

const makeSetStyles = (colors: any) => StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 9, paddingHorizontal: 4, borderRadius: 8, marginBottom: 2 },
  rowDone: { backgroundColor: colors.greenBg },
  num: { width: 30, fontSize: 15, fontWeight: '700', color: colors.primary, textAlign: 'center' },
  prev: { flex: 1, fontSize: 12, color: colors.textMuted, textAlign: 'center' },
  input: { width: 50, height: 36, backgroundColor: colors.card, borderRadius: 8, textAlign: 'center', fontSize: 16, fontWeight: '700', color: colors.text, marginHorizontal: 5 },
  check: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.border, justifyContent: 'center', alignItems: 'center' },
  checkDone: { backgroundColor: colors.green },
});

// ── Exercise Card (expanded / collapsed toggle) ───────────────────────────────
function ExerciseCard({ se, expanded, onToggle, colors, index }: { se: SessionExercise; expanded: boolean; onToggle: () => void; colors: any; index: number }) {
  const router = useRouter();
  const { exercise, sets, notes } = se;
  const done = sets.filter(s => s.done).length;
  const allDone = sets.length > 0 && done === sets.length;
  const cS = makeCardStyles(colors);

  return (
    <Animated.View entering={FadeInDown.delay(100 + index * 100).duration(400)} style={cS.wrap}>
      {/* Tappable header — toggles expand/collapse */}
      <TouchableOpacity style={cS.header} onPress={onToggle} activeOpacity={0.7}>
        <View style={cS.imgWrap}>
          <Image source={{ uri: exercise.image }} style={cS.img} contentFit="contain" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={cS.title}>{exercise.title}</Text>
          <Text style={[cS.sub, allDone && { color: colors.green }]}>
            {done}/{sets.length} done
          </Text>
        </View>
        <MaterialCommunityIcons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={22} color={colors.textMuted}
        />
        <TouchableOpacity style={cS.menu} onPress={e => e.stopPropagation?.()}>
          <MaterialCommunityIcons name="dots-vertical" size={22} color={colors.textMuted} />
        </TouchableOpacity>
      </TouchableOpacity>

      {/* Expanded content */}
      {expanded && (
        <Animated.View entering={FadeInDown.duration(300)}>
          <TextInput
            style={cS.notes} value={notes} placeholder="Notes..." placeholderTextColor={colors.textMuted} multiline
            onChangeText={v => workoutStore.updateNotes(exercise.id, v)}
          />
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <TouchableOpacity style={cS.rest}>
              <Ionicons name="timer-outline" size={15} color={colors.primary} />
              <Text style={cS.restTxt}>Rest Timer: 1min</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={cS.postureBtn} onPress={() => router.push(`/workout/posture?id=${exercise.id}` as any)}>
              <Ionicons name="scan-outline" size={15} color={colors.primary} />
              <Text style={cS.postureTxt}>AI Posture</Text>
            </TouchableOpacity>
          </View>
          <View style={cS.tHead}>
            <Text style={[cS.col, { width: 30 }]}>Set</Text>
            <Text style={[cS.col, { flex: 1, textAlign: 'center' }]}>Previous</Text>
            <Text style={[cS.col, { width: 60, textAlign: 'center' }]}>Kg</Text>
            <Text style={[cS.col, { width: 60, textAlign: 'center' }]}>Reps</Text>
            <Text style={[cS.col, { width: 34 }]} />
          </View>
          {sets.map((st, i) => <SetRow key={st.id} exerciseId={exercise.id} set={st} index={i} colors={colors} />)}
          <TouchableOpacity style={cS.addSet} onPress={() => workoutStore.addSet(exercise.id)}>
            <Text style={cS.addSetTxt}>+ Add Set</Text>
          </TouchableOpacity>
        </Animated.View>
      )}
    </Animated.View>
  );
}

const makeCardStyles = (colors: any) => StyleSheet.create({
  wrap: { marginHorizontal: 16, marginBottom: 12, backgroundColor: colors.backgroundSecondary, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: colors.border },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 0 },
  imgWrap: { width: 52, height: 52, borderRadius: 10, backgroundColor: colors.card, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  img: { width: '90%', height: '90%' },
  title: { fontSize: 15, fontWeight: '700', color: colors.text, lineHeight: 20 },
  sub: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  menu: { padding: 4 },
  notes: { fontSize: 14, color: colors.textMuted, marginTop: 12, marginBottom: 10, paddingVertical: 4 },
  rest: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  restTxt: { fontSize: 13, color: colors.primary, fontWeight: '600' },
  postureBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.primary + '15', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  postureTxt: { fontSize: 13, color: colors.primary, fontWeight: '600' },
  tHead: { flexDirection: 'row', alignItems: 'center', marginBottom: 4, paddingHorizontal: 4 },
  col: { fontSize: 12, color: colors.textMuted, fontWeight: '600' },
  addSet: { marginTop: 10, backgroundColor: colors.card, borderRadius: 50, paddingVertical: 14, alignItems: 'center' },
  addSetTxt: { color: colors.text, fontSize: 15, fontWeight: '600' },
});

// ── Screen ────────────────────────────────────────────────────────────────────
export default function WorkoutSessionScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const s = makeStyles(colors);
  const [seconds, setSeconds] = useState(0);
  const [exercises, setExercises] = useState<SessionExercise[]>(workoutStore.getExercises());
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  // track which exercise IDs are expanded (all expanded by default when added)
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const toggleExpanded = (id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  useEffect(() => {
    const unsub = workoutStore.subscribe(() => {
      const updated = workoutStore.getExercises();
      setExercises(updated);
      // auto-expand newly added exercises
      setExpandedIds(prev => {
        const next = new Set(prev);
        updated.forEach(se => next.add(se.exercise.id));
        return next;
      });
    });
    return unsub;
  }, []);

  useEffect(() => {
    timerRef.current = setInterval(() => setSeconds(s => s + 1), 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  const { vol, sets } = computeStats(exercises);

  const { programmeId, startTime: paramStartTime } = useLocalSearchParams();
  const sessionStartTimeRef = useRef<string>(
    paramStartTime ? (Array.isArray(paramStartTime) ? paramStartTime[0] : paramStartTime) : new Date().toISOString()
  );

  const handleFinish = () => {
    const params = new URLSearchParams();
    if (programmeId) params.append('programmeId', programmeId as string);
    params.append('duration', seconds.toString());
    params.append('volume', vol.toString());
    params.append('startTime', sessionStartTimeRef.current);
    params.append('endTime', new Date().toISOString());
    router.push(`/workout/workout-finish?${params.toString()}` as Href);
  };

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>

        {/* Header */}
        <Animated.View entering={FadeInDown.delay(100).duration(400)} style={s.header}>
          <TouchableOpacity style={s.hBtn} onPress={() => router.back()}>
            <MaterialCommunityIcons name="chevron-down" size={28} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity style={s.hBtn}>
            <MaterialCommunityIcons name="timer-outline" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={s.headerTimer}>{formatTime(seconds)}</Text>
          <TouchableOpacity style={s.finish} onPress={handleFinish}>
            <Text style={s.finishTxt}>Finish</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Stats */}
        <Animated.View entering={FadeInDown.delay(200).duration(400)} style={s.stats}>
          <View style={s.stat}>
            <Text style={s.statLbl}>Duration</Text>
            <Text style={s.statBlue}>{formatTime(seconds)}</Text>
          </View>
          <View style={s.divider} />
          <View style={s.stat}>
            <Text style={s.statLbl}>Volume</Text>
            <Text style={s.statVal}>{formatVolume(vol)} kg</Text>
          </View>
          <View style={s.divider} />
          <View style={s.stat}>
            <Text style={s.statLbl}>Sets</Text>
            <Text style={s.statVal}>{sets}</Text>
          </View>
        </Animated.View>

        {/* Body */}
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>
          {exercises.length === 0 && <View style={s.empty} />}

          {exercises.map((se, i) => (
            <ExerciseCard
              key={se.exercise.id}
              se={se}
              expanded={expandedIds.has(se.exercise.id)}
              onToggle={() => toggleExpanded(se.exercise.id)}
              colors={colors}
              index={i}
            />
          ))}

          <Animated.View entering={FadeInDown.delay(exercises.length * 100 + 300).duration(400)}>
            <TouchableOpacity
              style={s.addEx} activeOpacity={0.85}
              onPress={() => router.push({ pathname: '/workout/muscle-exercises', params: { mode: 'select' } } as Href)}
            >
              <Text style={s.addExTxt}>Add Exercises</Text>
            </TouchableOpacity>

            <TouchableOpacity style={s.more} activeOpacity={0.85}>
              <Text style={s.moreTxt}>More</Text>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>

      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const makeStyles = (colors: any) => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, gap: 8 },
  hBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerTimer: { flex: 1, textAlign: 'center', fontSize: 18, fontWeight: '700', color: colors.primary },
  finish: { backgroundColor: colors.green, borderRadius: 50, paddingHorizontal: 22, paddingVertical: 10 },
  finishTxt: { color: colors.background, fontSize: 15, fontWeight: '700' },
  stats: { marginHorizontal: 16, marginTop: 4, marginBottom: 16, borderWidth: 1, borderColor: colors.border, borderRadius: 16, flexDirection: 'row', alignItems: 'center', paddingVertical: 18, paddingHorizontal: 12 },
  stat: { flex: 1, alignItems: 'center', gap: 6 },
  statLbl: { fontSize: 13, color: colors.textMuted, fontWeight: '500' },
  statVal: { fontSize: 18, fontWeight: '700', color: colors.text },
  statBlue: { fontSize: 18, fontWeight: '700', color: colors.primary },
  divider: { width: 1, height: 36, backgroundColor: colors.border },
  scroll: { paddingBottom: 40 },
  empty: { minHeight: 200 },
  addEx: { marginHorizontal: 16, backgroundColor: colors.text, borderRadius: 50, paddingVertical: 18, alignItems: 'center', marginBottom: 12 },
  addExTxt: { color: colors.background, fontSize: 16, fontWeight: '700' },
  more: { marginHorizontal: 16, backgroundColor: colors.card, borderRadius: 50, paddingVertical: 18, alignItems: 'center' },
  moreTxt: { color: colors.text, fontSize: 16, fontWeight: '600' },
});
