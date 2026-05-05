import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Modal,
  Platform,
  Dimensions,
  KeyboardAvoidingView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Svg, { Path, Defs, LinearGradient, Stop, Line, Text as SvgText } from 'react-native-svg';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';

const { width } = Dimensions.get('window');

// ── Types ────────────────────────────────────────────────────────────────────
type Entry = { date: Date; value: number };

// ── Area chart helpers ───────────────────────────────────────────────────────
const CHART_WIDTH = width - 40;
const CHART_HEIGHT = 200;
const PADDING = { top: 20, right: 45, bottom: 20, left: 10 };

function buildPaths(entries: Entry[]) {
  if (entries.length < 2) return { linePath: '', areaPath: '' };

  const values = entries.map((e) => e.value);
  const minV = Math.min(...values);
  const maxV = Math.max(...values);
  const range = maxV - minV || 1;

  const plotW = CHART_WIDTH - PADDING.left - PADDING.right;
  const plotH = CHART_HEIGHT - PADDING.top - PADDING.bottom;

  const pts = entries.map((e, i) => {
    const x = PADDING.left + (i / (entries.length - 1)) * plotW;
    const y = PADDING.top + plotH - ((e.value - minV) / range) * plotH;
    return { x, y };
  });

  // Smooth cubic bezier
  let linePath = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1];
    const curr = pts[i];
    const cpx = (prev.x + curr.x) / 2;
    linePath += ` C ${cpx} ${prev.y}, ${cpx} ${curr.y}, ${curr.x} ${curr.y}`;
  }

  const bottom = PADDING.top + plotH;
  const areaPath =
    linePath +
    ` L ${pts[pts.length - 1].x} ${bottom} L ${pts[0].x} ${bottom} Z`;

  return { linePath, areaPath, pts, minV, maxV, plotH };
}

function AreaChart({ entries, colors }: { entries: Entry[]; colors: any }) {
  if (entries.length === 0) {
    return (
      <View style={[chart.empty, { borderColor: colors.sectionDivider }]}>
        <Text style={[chart.emptyText, { color: colors.textMuted }]}>No data yet</Text>
      </View>
    );
  }

  const result = buildPaths(entries);
  if (!result.pts) return null;

  const { linePath, areaPath, pts, minV, maxV, plotH } = result as any;

  // Y-axis labels (5 levels)
  const levels = 5;
  const yLabels = Array.from({ length: levels + 1 }, (_, i) => {
    const val = minV + ((maxV - minV) * i) / levels;
    return { label: Math.round(val).toString(), y: PADDING.top + plotH - (i / levels) * plotH };
  });

  return (
    <View style={chart.container}>
      <Svg width={CHART_WIDTH} height={CHART_HEIGHT}>
        <Defs>
          <LinearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#3DA9FC" stopOpacity="0.35" />
            <Stop offset="1" stopColor="#3DA9FC" stopOpacity="0.02" />
          </LinearGradient>
        </Defs>

        {/* Dashed horizontal grid lines */}
        {yLabels.map((l, i) => (
          <Line
            key={i}
            x1={PADDING.left}
            y1={l.y}
            x2={CHART_WIDTH - PADDING.right}
            y2={l.y}
            stroke={colors.sectionDivider}
            strokeWidth="1"
            strokeDasharray="4,4"
          />
        ))}

        {/* Y-axis labels */}
        {yLabels.map((l, i) => (
          <SvgText
            key={`lbl-${i}`}
            x={CHART_WIDTH - PADDING.right + 6}
            y={l.y + 4}
            fontSize="11"
            fill={colors.textMuted}
            fontFamily={Fonts.regular}
          >
            {l.label}
          </SvgText>
        ))}

        {/* Area fill */}
        <Path d={areaPath} fill="url(#areaGrad)" />

        {/* Line */}
        <Path d={linePath} stroke="#3DA9FC" strokeWidth="2" fill="none" />

        {/* Dots on endpoints */}
        {[pts[0], pts[pts.length - 1]].map((p: any, i: number) => (
          <React.Fragment key={i}>
            <Path
              d={`M ${p.x - 6} ${p.y} a 6 6 0 1 0 12 0 a 6 6 0 1 0 -12 0`}
              fill="white"
              stroke="#3DA9FC"
              strokeWidth="2"
            />
          </React.Fragment>
        ))}
      </Svg>
    </View>
  );
}

const chart = StyleSheet.create({
  container: { marginVertical: 10 },
  empty: {
    height: CHART_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    marginVertical: 10,
  },
  emptyText: { fontSize: 14, fontFamily: Fonts.regular },
});

// ── Format helpers ────────────────────────────────────────────────────────────
function formatDate(d: Date) {
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}
function formatTime(d: Date) {
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

// ── Main Screen ───────────────────────────────────────────────────────────────
export default function MeasureDetailScreen() {
  const { label, unit } = useLocalSearchParams<{ label: string; unit: string }>();
  const router = useRouter();
  const { colors } = useTheme();

  const displayUnit = unit || '';

  const [entries, setEntries] = useState<Entry[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [inputValue, setInputValue] = useState('');

  const handleAdd = () => {
    const num = parseFloat(inputValue);
    if (isNaN(num)) {
      Alert.alert('Invalid value', 'Please enter a valid number.');
      return;
    }
    setEntries((prev) =>
      [{ date: new Date(), value: num }, ...prev].sort((a, b) => b.date.getTime() - a.date.getTime())
    );
    setInputValue('');
    setModalVisible(false);
  };

  const s = makeStyles(colors);

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} style={s.iconBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setModalVisible(true)} style={s.iconBtn}>
          <Ionicons name="add" size={28} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        {/* Title */}
        <Text style={s.title}>{label}</Text>

        {/* Chart */}
        <AreaChart entries={[...entries].reverse()} colors={colors} />

        <View style={s.divider} />

        {/* History */}
        <Text style={s.historyTitle}>History</Text>

        {entries.length === 0 ? (
          <Text style={s.emptyHistory}>No entries yet. Tap + to add one.</Text>
        ) : (
          entries.map((e, i) => (
            <View key={i} style={s.historyRow}>
              <View>
                <Text style={s.historyDate}>{formatDate(e.date)}</Text>
                <Text style={s.historyTime}>{formatTime(e.date)}</Text>
              </View>
              <Text style={s.historyValue}>
                {e.value} {displayUnit}
              </Text>
            </View>
          ))
        )}
      </ScrollView>

      {/* Add Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={s.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <TouchableOpacity style={s.modalBackdrop} onPress={() => setModalVisible(false)} />
          <View style={[s.modalSheet, { backgroundColor: colors.background }]}>
            <Text style={[s.modalTitle, { color: colors.text }]}>Add {label}</Text>

            <View style={[s.inputRow, { borderColor: colors.sectionDivider, backgroundColor: colors.card }]}>
              <TextInput
                style={[s.input, { color: colors.text }]}
                placeholder={`Value${displayUnit ? ` (${displayUnit})` : ''}`}
                placeholderTextColor={colors.textMuted}
                keyboardType="decimal-pad"
                value={inputValue}
                onChangeText={setInputValue}
                autoFocus
              />
            </View>

            <TouchableOpacity style={s.saveBtn} onPress={handleAdd}>
              <Text style={s.saveBtnText}>Save</Text>
            </TouchableOpacity>

            <TouchableOpacity style={s.cancelBtn} onPress={() => setModalVisible(false)}>
              <Text style={[s.cancelBtnText, { color: colors.textMuted }]}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
function makeStyles(colors: any) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingVertical: 12,
    },
    iconBtn: { padding: 4 },
    scroll: { paddingHorizontal: 20, paddingBottom: 60 },
    title: {
      fontSize: 26,
      fontFamily: Fonts.bold,
      color: colors.text,
      marginBottom: 10,
    },
    divider: { height: 1, backgroundColor: colors.sectionDivider, marginVertical: 20 },
    historyTitle: {
      fontSize: 22,
      fontFamily: Fonts.bold,
      color: colors.text,
      marginBottom: 16,
    },
    emptyHistory: {
      fontSize: 14,
      fontFamily: Fonts.regular,
      color: colors.textMuted,
    },
    historyRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: colors.sectionDivider,
    },
    historyDate: {
      fontSize: 15,
      fontFamily: Fonts.bold,
      color: colors.text,
    },
    historyTime: {
      fontSize: 12,
      fontFamily: Fonts.regular,
      color: colors.textMuted,
      marginTop: 2,
    },
    historyValue: {
      fontSize: 16,
      fontFamily: Fonts.regular,
      color: colors.text,
    },
    // Modal
    modalOverlay: {
      flex: 1,
      justifyContent: 'flex-end',
    },
    modalBackdrop: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.4)',
    },
    modalSheet: {
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      padding: 24,
      paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    },
    modalTitle: {
      fontSize: 18,
      fontFamily: Fonts.bold,
      marginBottom: 20,
    },
    inputRow: {
      borderWidth: 1,
      borderRadius: 12,
      paddingHorizontal: 16,
      marginBottom: 16,
    },
    input: {
      height: 52,
      fontSize: 16,
      fontFamily: Fonts.regular,
    },
    saveBtn: {
      backgroundColor: '#3DA9FC',
      paddingVertical: 15,
      borderRadius: 30,
      alignItems: 'center',
      marginBottom: 10,
    },
    saveBtnText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontFamily: Fonts.bold,
    },
    cancelBtn: {
      paddingVertical: 10,
      alignItems: 'center',
    },
    cancelBtnText: {
      fontSize: 15,
      fontFamily: Fonts.regular,
    },
  });
}
