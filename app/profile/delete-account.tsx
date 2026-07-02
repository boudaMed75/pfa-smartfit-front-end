import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/auth';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { useTranslation } from 'react-i18next';
import Animated, { FadeInDown } from 'react-native-reanimated';

export default function DeleteAccountScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { colors } = useTheme();
  const { signOut } = useAuth();
  const styles = makeStyles(colors);

  const handleDelete = () => {
    Alert.alert(
      t('profile.settings.deleteAccountTitle'),
      t('profile.settings.deleteAccountDesc'),
      [
        { text: 'Cancel', style: 'cancel' },
        { text: t('profile.settings.deleteBtn'), style: 'destructive', onPress: () => { signOut(); router.replace('/auth/welcome'); } },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('profile.settings.deleteAccount')}</Text>
      </Animated.View>
      <View style={styles.content}>
        <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.iconWrap}>
          <MaterialCommunityIcons name="alert-circle-outline" size={48} color="#EF4444" />
        </Animated.View>
        <Animated.Text entering={FadeInDown.delay(250).duration(400)} style={[styles.title, { color: colors.text }]}>{t('profile.settings.deleteAccountTitle')}</Animated.Text>
        <Animated.Text entering={FadeInDown.delay(300).duration(400)} style={[styles.text, { color: colors.textMuted }]}>{t('profile.settings.deleteAccountDesc')}</Animated.Text>
        <Animated.View entering={FadeInDown.delay(350).duration(400)} style={{ width: '100%' }}>
          <TouchableOpacity style={[styles.deleteBtn, { backgroundColor: '#EF4444' }]} onPress={handleDelete}>
            <MaterialCommunityIcons name="trash-can-outline" size={20} color="#FFFFFF" />
            <Text style={styles.deleteBtnText}>{t('profile.settings.deleteBtn')}</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

const makeStyles = (colors: any) => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 15 },
  backButton: { marginRight: 20, width: 40, height: 40, borderRadius: 12, backgroundColor: colors.backgroundSecondary, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { color: colors.text, fontSize: 22, fontFamily: Fonts.bold },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40, gap: 20 },
  iconWrap: { width: 96, height: 96, borderRadius: 48, backgroundColor: '#EF4444' + '15', justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 22, fontFamily: Fonts.bold, textAlign: 'center' },
  text: { fontSize: 15, fontFamily: Fonts.regular, textAlign: 'center', lineHeight: 22 },
  deleteBtn: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 16, borderRadius: 30 },
  deleteBtnText: { color: '#FFFFFF', fontSize: 16, fontFamily: Fonts.bold },
});
