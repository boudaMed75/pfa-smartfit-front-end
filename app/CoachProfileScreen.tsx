import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Dimensions,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Supposons que vos polices sont définies ici, sinon remplacez par vos propres styles de police
import { Fonts } from '@/constants/theme';

const { width } = Dimensions.get('window');

const PROGRAMS = [
    {
        id: '1',
        title: 'Time-Efficient 3-Day Full Body Program',
        image: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=500&auto=format&fit=crop',
        rating: '4.6',
        downloads: '318',
    },
    {
        id: '2',
        title: '5 Days Program',
        image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=500&auto=format&fit=crop',
        rating: '4.8',
        downloads: '9,824',
    }
];

export default function CoachProfileScreen() {
    const router = useRouter();
    const [activeChartTab, setActiveChartTab] = useState('Workouts');

    return (
        <SafeAreaView style={styles.root} edges={['top']}>

            {/* Top Bar */}
            <View style={styles.topBar}>
                <TouchableOpacity style={styles.iconBtn} onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
                </TouchableOpacity>
                <Text style={styles.topBarTitle}>Profile</Text>
                <TouchableOpacity style={styles.iconBtn}>
                    <MaterialCommunityIcons name="dots-vertical" size={24} color="#FFFFFF" />
                </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

                {/* Header Section (Avatar & Info) */}
                <View style={styles.headerSection}>

                    {/* Avatar (Forme hexagonale simulée avec des bordures / conteneur) */}
                    <View style={styles.avatarBorder}>
                        <View style={styles.avatarContainer}>
                            <Image
                                source={{ uri: 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?q=80&w=300&auto=format&fit=crop' }}
                                style={styles.avatar}
                                contentFit="cover"
                            />
                        </View>
                    </View>

                    {/* Badge Subscriber */}
                    <View style={styles.badgeRow}>
                        <Text style={styles.badgeText}>SUBSCRIBER</Text>
                        <MaterialCommunityIcons name="check-decagram" size={16} color="#A0A0A0" />
                    </View>

                    {/* Nom */}
                    <Text style={styles.profileName}>ALJANABI</Text>

                    {/* Stats Row */}
                    <View style={styles.statsRow}>
                        <View style={styles.statItem}>
                            <Text style={styles.statNumber}>176</Text>
                            <Text style={styles.statLabel}>Workouts</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <Text style={styles.statNumber}>1 179</Text>
                            <Text style={styles.statLabel}>Followers</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <Text style={styles.statNumber}>9</Text>
                            <Text style={styles.statLabel}>Following</Text>
                        </View>
                    </View>

                    {/* Bouton Follow */}
                    <TouchableOpacity style={styles.followButton}>
                        <Text style={styles.followButtonText}>Follow</Text>
                    </TouchableOpacity>

                    {/* Social Links */}
                    <View style={styles.socialRow}>
                        <TouchableOpacity style={styles.socialBtn}>
                            <Ionicons name="logo-youtube" size={16} color="#FFFFFF" />
                            <Text style={styles.socialText}>YouTube</Text>
                        </TouchableOpacity>
                        <View style={styles.socialDivider} />
                        <TouchableOpacity style={styles.socialBtn}>
                            <Ionicons name="logo-instagram" size={16} color="#FFFFFF" />
                            <Text style={styles.socialText}>Instagram</Text>
                        </TouchableOpacity>
                        <View style={styles.socialDivider} />
                        <TouchableOpacity style={styles.socialBtn}>
                            <Ionicons name="logo-tiktok" size={16} color="#FFFFFF" />
                            <Text style={styles.socialText}>TikTok</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.mainDivider} />

                {/* Chart Section */}
                <View style={styles.chartSection}>
                    <Text style={styles.chartDate}>06 Apr - 12 Apr</Text>
                    <Text style={styles.chartTitle}>4 workouts</Text>

                    {/* Mock Graphique */}
                    <View style={styles.chartContainer}>
                        {/* Lignes de fond horizontales */}
                        <View style={[styles.bgLine, { bottom: 20 }]} />
                        <View style={[styles.bgLine, { bottom: 60 }]} />
                        <View style={[styles.bgLine, { bottom: 100 }]} />

                        {/* Simulation de la ligne du graphique et des points */}
                        <View style={styles.chartMockPath}>
                            {/* Note: Un vrai graphique nécessiterait 'react-native-svg'. 
                 Ceci est une simulation visuelle avec des points alignés.
               */}
                            <View style={[styles.chartDot, { bottom: 100 }]} />
                            <View style={[styles.chartDot, { bottom: 60 }]} />
                            <View style={[styles.chartDot, { bottom: 60 }]} />
                            <View style={[styles.chartDot, { bottom: 60 }]} />
                            <View style={[styles.chartDot, { bottom: 100 }]} />
                            <View style={[styles.chartDot, { bottom: 100 }]} />
                            <View style={[styles.chartDot, { bottom: 120 }]} />
                            <View style={[styles.chartDot, { bottom: 20 }]} />
                            <View style={[styles.chartDot, { bottom: 60 }]} />

                            {/* Point Actif avec son crosshair */}
                            <View style={styles.activePointWrapper}>
                                <View style={styles.activeCrosshairVertical} />
                                <View style={styles.activeCrosshairHorizontal} />
                                <View style={[styles.chartDot, styles.activeChartDot]} />
                            </View>

                            <View style={[styles.chartDot, { bottom: 100 }]} />
                            <View style={[styles.chartDot, { bottom: 20 }]} />
                        </View>
                    </View>

                    {/* Chart Tabs */}
                    <View style={styles.chartTabsRow}>
                        {['Duration', 'Volume', 'Workouts'].map((tab) => {
                            const isActive = activeChartTab === tab;
                            let iconName: any = 'time-outline';
                            if (tab === 'Volume') iconName = 'bar-chart-outline';
                            if (tab === 'Workouts') iconName = 'analytics-outline';

                            return (
                                <TouchableOpacity
                                    key={tab}
                                    style={[styles.chartTabPill, isActive && styles.chartTabPillActive]}
                                    onPress={() => setActiveChartTab(tab)}
                                >
                                    <Ionicons
                                        name={iconName}
                                        size={16}
                                        color={isActive ? '#1A6BFF' : '#A0A0A0'}
                                    />
                                    <Text style={[styles.chartTabText, isActive && styles.chartTabTextActive]}>
                                        {tab}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </View>

                {/* Compare Button */}
                <View style={styles.compareContainer}>
                    <TouchableOpacity style={styles.compareBtn}>
                        <View style={styles.compareLeft}>
                            <View style={styles.compareAvatars}>
                                <Image source={{ uri: 'https://ui-avatars.com/api/?name=User&background=1A6BFF&color=fff' }} style={[styles.miniAvatar, { zIndex: 2 }]} />
                                <Image source={{ uri: 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?q=80&w=100' }} style={[styles.miniAvatar, { marginLeft: -12, zIndex: 1 }]} />
                            </View>
                            <Text style={styles.compareText}>Compare</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="#FFFFFF" />
                    </TouchableOpacity>
                </View>

                <View style={styles.mainDivider} />

                {/* List Actions */}
                <View style={styles.listSection}>
                    <TouchableOpacity style={styles.listItem}>
                        <View style={styles.listIconBox}>
                            <MaterialCommunityIcons name="file-document-outline" size={24} color="#A0A0A0" />
                        </View>
                        <View style={styles.listContent}>
                            <Text style={styles.listTitle}>Workout history</Text>
                            <Text style={styles.listSubtitle}>176 workouts</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="#FFFFFF" />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.listItem}>
                        <View style={styles.listIconBox}>
                            <MaterialCommunityIcons name="share-outline" size={24} color="#A0A0A0" />
                        </View>
                        <View style={styles.listContent}>
                            <Text style={styles.listTitle}>Shared Programs</Text>
                            <Text style={styles.listSubtitle}>3</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="#FFFFFF" />
                    </TouchableOpacity>
                </View>

                {/* Programs Section */}
                <View style={styles.programsSection}>
                    <Text style={styles.sectionTitle}>Programs by ALJANABI</Text>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.programsScroll}
                    >
                        {PROGRAMS.map((prog) => (
                            <TouchableOpacity key={prog.id} style={styles.programCard} activeOpacity={0.8}>
                                <Image source={{ uri: prog.image }} style={styles.programImage} contentFit="cover" />
                                <View style={styles.programInfo}>
                                    <Text style={styles.programTitle} numberOfLines={2}>{prog.title}</Text>
                                    <View style={styles.programStats}>
                                        <Ionicons name="star" size={14} color="#A0A0A0" />
                                        <Text style={styles.programStatText}>{prog.rating}</Text>
                                        <Text style={styles.programStatDot}>•</Text>
                                        <Text style={styles.programStatText}>{prog.downloads} Downloads</Text>
                                    </View>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    root: {
        flex: 1,
        backgroundColor: '#000000',
    },
    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    iconBtn: {
        padding: 4,
    },
    topBarTitle: {
        color: '#FFFFFF',
        fontSize: 18,
        fontFamily: Fonts?.semiBold, // Adaptez selon votre configuration de police
        fontWeight: '600',
    },
    scrollContent: {
        paddingBottom: 50,
    },
    headerSection: {
        alignItems: 'center',
        paddingHorizontal: 20,
        marginTop: 20,
    },
    avatarBorder: {
        padding: 3,
        borderWidth: 2,
        borderColor: '#333333',
        borderRadius: 50, // Utilisez un nombre élevé pour simuler un cercle/hexagone arrondi
        marginBottom: 12,
    },
    avatarContainer: {
        width: 90,
        height: 90,
        borderRadius: 45,
        overflow: 'hidden',
        backgroundColor: '#222222',
    },
    avatar: {
        width: '100%',
        height: '100%',
    },
    badgeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginBottom: 8,
    },
    badgeText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: '700',
        letterSpacing: 1,
    },
    profileName: {
        color: '#FFFFFF',
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
        textTransform: 'uppercase',
    },
    statsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 24,
    },
    statItem: {
        alignItems: 'center',
        minWidth: 80,
    },
    statNumber: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    statLabel: {
        color: '#A0A0A0',
        fontSize: 13,
    },
    statDivider: {
        width: 1,
        height: 20,
        backgroundColor: '#333333',
        marginHorizontal: 10,
    },
    followButton: {
        backgroundColor: '#FFFFFF',
        paddingVertical: 12,
        paddingHorizontal: 40,
        borderRadius: 25,
        width: 200,
        alignItems: 'center',
        marginBottom: 24,
    },
    followButtonText: {
        color: '#000000',
        fontSize: 16,
        fontWeight: 'bold',
    },
    socialRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    socialBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    socialText: {
        color: '#FFFFFF',
        fontSize: 13,
        fontWeight: '500',
    },
    socialDivider: {
        width: 1,
        height: 12,
        backgroundColor: '#333333',
        marginHorizontal: 12,
    },
    mainDivider: {
        height: 1,
        backgroundColor: '#1A1A1A',
        marginVertical: 20,
    },
    chartSection: {
        paddingHorizontal: 20,
    },
    chartDate: {
        color: '#A0A0A0',
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 4,
    },
    chartTitle: {
        color: '#FFFFFF',
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 20,
    },
    chartContainer: {
        height: 140,
        marginBottom: 24,
        position: 'relative',
        justifyContent: 'flex-end',
    },
    bgLine: {
        position: 'absolute',
        left: 0,
        right: 0,
        height: 1,
        backgroundColor: '#1A1A1A',
    },
    chartMockPath: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        height: '100%',
        paddingBottom: 20,
    },
    chartDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#000000',
        borderWidth: 2,
        borderColor: '#1A6BFF',
        position: 'absolute',
    },
    activePointWrapper: {
        position: 'absolute',
        bottom: 100, // Ajustez selon le point actif
        left: '75%', // Position simulée du point actif
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10,
    },
    activeChartDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#1A6BFF',
        borderWidth: 0,
        position: 'relative',
        bottom: 0,
    },
    activeCrosshairVertical: {
        position: 'absolute',
        width: 2,
        height: 140,
        backgroundColor: '#1A6BFF',
        top: -40,
    },
    activeCrosshairHorizontal: {
        position: 'absolute',
        height: 1,
        width: 1000, // Ligne horizontale infinie
        backgroundColor: 'rgba(26, 107, 255, 0.3)',
    },
    chartTabsRow: {
        flexDirection: 'row',
        gap: 12,
    },
    chartTabPill: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#333333',
        backgroundColor: '#000000',
        gap: 6,
    },
    chartTabPillActive: {
        borderColor: '#1A6BFF',
        backgroundColor: 'rgba(26, 107, 255, 0.1)',
    },
    chartTabText: {
        color: '#A0A0A0',
        fontSize: 13,
        fontWeight: '500',
    },
    chartTabTextActive: {
        color: '#1A6BFF',
        fontWeight: '600',
    },
    compareContainer: {
        paddingHorizontal: 20,
        marginTop: 24,
    },
    compareBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#111111',
        borderRadius: 12,
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderWidth: 1,
        borderColor: '#222222',
    },
    compareLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    compareAvatars: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    miniAvatar: {
        width: 28,
        height: 28,
        borderRadius: 14,
        borderWidth: 2,
        borderColor: '#111111',
    },
    compareText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    listSection: {
        paddingHorizontal: 20,
    },
    listItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
    },
    listIconBox: {
        width: 30,
        alignItems: 'flex-start',
    },
    listContent: {
        flex: 1,
    },
    listTitle: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 4,
    },
    listSubtitle: {
        color: '#A0A0A0',
        fontSize: 13,
    },
    programsSection: {
        marginTop: 24,
    },
    sectionTitle: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
        marginHorizontal: 20,
        marginBottom: 16,
    },
    programsScroll: {
        paddingHorizontal: 20,
        gap: 16,
    },
    programCard: {
        width: width * 0.7,
    },
    programImage: {
        width: '100%',
        height: 180,
        borderRadius: 16,
        marginBottom: 12,
    },
    programInfo: {
        paddingHorizontal: 4,
    },
    programTitle: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 8,
        lineHeight: 22,
    },
    programStats: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    programStatText: {
        color: '#A0A0A0',
        fontSize: 13,
    },
    programStatDot: {
        color: '#A0A0A0',
        fontSize: 13,
        marginHorizontal: 4,
    },
});