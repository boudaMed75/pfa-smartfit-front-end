import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter, useLocalSearchParams } from 'expo-router';
import React, { useState, useEffect } from 'react';
import {
    Dimensions,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Alert,
    ActivityIndicator,
    Linking
} from 'react-native';
import { WebView } from 'react-native-webview';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import Reanimated, { FadeInDown } from 'react-native-reanimated';

import CoachClientService from '@/api-service/coachClientService';
import { CoachProfileDto } from '@/models/coachClient';

const { width } = Dimensions.get('window');

const generateChartHtml = (tab: string, colors: any) => {
    let dataSets = [45, 52, 38, 65, 48, 55, 60, 40, 50, 45, 60, 70];
    let unit = ' min';
    
    if (tab === 'Volume') {
        dataSets = [120, 150, 90, 200, 140, 180, 160, 130, 170, 150, 190, 210];
        unit = ' kg';
    } else if (tab === 'Workouts') {
        dataSets = [1, 2, 0, 3, 1, 2, 2, 1, 3, 2, 3, 4];
        unit = '';
    }

    return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
        <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
        <style>
            body { margin: 0; padding: 5px 15px; background-color: ${colors.background}; overflow: hidden; display: flex; justify-content: center; align-items: center; height: 100vh; box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
            canvas { width: 100% !important; height: 100% !important; }
        </style>
    </head>
    <body>
        <canvas id="myChart"></canvas>
        <script>
            const ctx = document.getElementById('myChart').getContext('2d');
            
            // Create gradient
            let gradient = ctx.createLinearGradient(0, 0, 0, 200);
            gradient.addColorStop(0, '${colors.primary}60'); // 60% opacity
            gradient.addColorStop(1, '${colors.primary}00'); // 0% opacity

            const chart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'W9', 'W10', 'W11', 'Now'],
                    datasets: [{
                        label: '${tab}',
                        data: [${dataSets.join(',')}],
                        borderColor: '${colors.primary}',
                        backgroundColor: gradient,
                        borderWidth: 3,
                        pointBackgroundColor: '${colors.background}',
                        pointBorderColor: '${colors.primary}',
                        pointBorderWidth: 2,
                        pointRadius: 4,
                        pointHoverRadius: 6,
                        fill: true,
                        tension: 0.4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            backgroundColor: '${colors.backgroundSecondary}',
                            titleColor: '${colors.text}',
                            bodyColor: '${colors.text}',
                            borderColor: '${colors.border}',
                            borderWidth: 1,
                            padding: 10,
                            displayColors: false,
                            callbacks: {
                                label: function(context) {
                                    return context.parsed.y + '${unit}';
                                }
                            }
                        }
                    },
                    scales: {
                        x: {
                            grid: { display: false },
                            ticks: { color: '${colors.textMuted}', font: { size: 10 } }
                        },
                        y: {
                            grid: { color: '${colors.border}', borderDash: [5, 5] },
                            ticks: { display: false },
                            border: { display: false }
                        }
                    }
                }
            });
        </script>
    </body>
    </html>
    `;
};

export default function CoachProfileScreen() {
    const router = useRouter();
    const { coachId } = useLocalSearchParams();
    const { colors } = useTheme();
    const styles = makeStyles(colors);
    
    const [activeChartTab, setActiveChartTab] = useState('Workouts');
    const [isFollowing, setIsFollowing] = useState(false);
    const [favorites, setFavorites] = useState<string[]>([]);
    const [coachProfile, setCoachProfile] = useState<CoachProfileDto | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (coachId) {
            CoachClientService.getCoachProfile(coachId as string)
                .then(data => {
                    setCoachProfile(data);
                    setLoading(false);
                })
                .catch(err => {
                    console.error("Failed to fetch coach profile:", err);
                    setLoading(false);
                });
        }
    }, [coachId]);

    const handleFollowToggle = () => {
        setIsFollowing(!isFollowing);
    };

    const openSocial = (platform: string) => {
        let url = '';
        if (platform === 'YouTube') url = 'https://www.youtube.com/';
        else if (platform === 'Instagram') url = 'https://www.instagram.com/';
        else if (platform === 'TikTok') url = 'https://www.tiktok.com/';
        
        Linking.canOpenURL(url).then(supported => {
            if (supported) {
                Linking.openURL(url);
            } else {
                Alert.alert('Erreur', `Impossible d'ouvrir ${platform}`);
            }
        });
    };

    const handleUseProgram = (prog: any) => {
        Alert.alert(
            '✅ Programme ajouté !',
            `"${prog.title}" a été ajouté à vos entraînements. Vous pouvez maintenant le démarrer depuis votre tableau de bord.`,
            [
                { text: 'Voir le programme', onPress: () => router.push({ pathname: '/programme/programme-detaille', params: { id: prog.id } }) },
                { text: 'OK', style: 'cancel' },
            ]
        );
    };


    const toggleFavorite = (id: string) => {
        setFavorites(prev => prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]);
    };
    const handleSubscribe = (prog: any) => {
        Alert.alert('Abonnement', `Voulez-vous vous abonner au programme ${prog.title} pour ${prog.price}$/mois ?`);
    };

    if (loading || !coachProfile) {
        return (
            <SafeAreaView style={[styles.root, { justifyContent: 'center', alignItems: 'center' }]} edges={['top']}>
                <ActivityIndicator size="large" color={colors.primary} />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.root} edges={['top']}>
            {/* Top Bar */}
            <View style={styles.topBar}>
                <TouchableOpacity style={styles.iconBtn} onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={styles.topBarTitle}>Profile</Text>
                <TouchableOpacity style={styles.iconBtn}>
                    <MaterialCommunityIcons name="dots-vertical" size={24} color={colors.text} />
                </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

                {/* Header Section (Avatar & Info) */}
                <Reanimated.View entering={FadeInDown.delay(100).duration(400)} style={styles.headerSection}>

                    {/* Avatar */}
                    <View style={styles.avatarBorder}>
                        <View style={styles.avatarContainer}>
                            <Image
                                source={{ uri: coachProfile.avatar || 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?q=80&w=300' }}
                                style={styles.avatar}
                                contentFit="cover"
                            />
                        </View>
                    </View>

                    {/* Badge Subscriber */}
                    {coachProfile.isSubscriber && (
                        <View style={styles.badgeRow}>
                            <Text style={styles.badgeText}>SUBSCRIBER</Text>
                            <MaterialCommunityIcons name="check-decagram" size={16} color={colors.primary} />
                        </View>
                    )}

                    {/* Nom */}
                    <Text style={styles.profileName}>
                        {coachProfile.name} {coachProfile.isVerified && <MaterialCommunityIcons name="check-decagram" size={20} color="#00FF88" />}
                    </Text>

                    {/* Stats Row */}
                    <View style={styles.statsRow}>
                        <View style={styles.statItem}>
                            <Text style={styles.statNumber}>{coachProfile.stats?.workoutsCount || 0}</Text>
                            <Text style={styles.statLabel}>Workouts</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <Text style={styles.statNumber}>{coachProfile.stats?.followersCount || 0}</Text>
                            <Text style={styles.statLabel}>Followers</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <Text style={styles.statNumber}>{coachProfile.stats?.followingCount || 0}</Text>
                            <Text style={styles.statLabel}>Following</Text>
                        </View>
                    </View>

                    {/* Action Buttons Row */}
                    <View style={styles.actionButtonsRow}>
                        {/* Bouton Follow */}
                        <TouchableOpacity 
                            style={[styles.actionButton, styles.followButton, isFollowing && styles.followingButton]}
                            onPress={handleFollowToggle}
                        >
                            <Text style={[styles.actionButtonText, styles.followButtonText, isFollowing && styles.followingButtonText]}>
                                {isFollowing ? 'Following' : 'Follow'}
                            </Text>
                        </TouchableOpacity>

                        {/* Bouton Message */}
                        <TouchableOpacity 
                            style={[styles.actionButton, styles.messageButton]}
                            onPress={() => router.push({ pathname: '/social/chat', params: { coachId: coachProfile.id, coachName: coachProfile.name, coachAvatar: coachProfile.avatar } })}
                        >
                            <Ionicons name="chatbubble-ellipses" size={18} color={colors.text} />
                            <Text style={[styles.actionButtonText, styles.messageButtonText]}>
                                Message
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Social Links */}
                    <View style={styles.socialRow}>
                        <TouchableOpacity style={styles.socialBtn} onPress={() => openSocial('YouTube')}>
                            <Ionicons name="logo-youtube" size={16} color={colors.text} />
                            <Text style={styles.socialText}>YouTube</Text>
                        </TouchableOpacity>
                        <View style={styles.socialDivider} />
                        <TouchableOpacity style={styles.socialBtn} onPress={() => openSocial('Instagram')}>
                            <Ionicons name="logo-instagram" size={16} color={colors.text} />
                            <Text style={styles.socialText}>Instagram</Text>
                        </TouchableOpacity>
                        <View style={styles.socialDivider} />
                        <TouchableOpacity style={styles.socialBtn} onPress={() => openSocial('TikTok')}>
                            <Ionicons name="logo-tiktok" size={16} color={colors.text} />
                            <Text style={styles.socialText}>TikTok</Text>
                        </TouchableOpacity>
                    </View>
                </Reanimated.View>

                <Reanimated.View entering={FadeInDown.delay(200).duration(400)} style={styles.mainDivider} />

                {/* Chart Section */}
                <Reanimated.View entering={FadeInDown.delay(300).duration(400)} style={styles.chartSection}>
                    <Text style={styles.chartDate}>Past 12 Weeks</Text>
                    <Text style={styles.chartTitle}>Overview</Text>

                    {/* Web View Chart */}
                    <View style={styles.chartContainer}>
                        <WebView 
                            originWhitelist={['*']}
                            source={{ html: generateChartHtml(activeChartTab, colors) }} 
                            style={{ flex: 1, backgroundColor: colors.background, opacity: 0.99 }}
                            scrollEnabled={false}
                            javaScriptEnabled={true}
                            domStorageEnabled={true}
                        />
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
                                        color={isActive ? colors.primary : colors.textMuted}
                                    />
                                    <Text style={[styles.chartTabText, isActive && styles.chartTabTextActive]}>
                                        {tab}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </Reanimated.View>

                {/* Compare Button */}
                {/* Compare Button */}
                <Reanimated.View entering={FadeInDown.delay(400).duration(400)} style={styles.compareContainer}>
                    <TouchableOpacity style={styles.compareBtn} onPress={() => router.push('/profile/compare')}>
                        <View style={styles.compareLeft}>
                            <View style={styles.compareAvatars}>
                                <Image source={{ uri: 'https://ui-avatars.com/api/?name=User&background=00FF88&color=000' }} style={[styles.miniAvatar, { zIndex: 2 }]} />
                                <Image source={{ uri: coachProfile.avatar || 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?q=80&w=100' }} style={[styles.miniAvatar, { marginLeft: -12, zIndex: 1 }]} />
                            </View>
                            <Text style={styles.compareText}>Compare with {coachProfile.name.split(' ')[0]}</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color={colors.text} />
                    </TouchableOpacity>
                </Reanimated.View>

                <Reanimated.View entering={FadeInDown.delay(500).duration(400)} style={styles.mainDivider} />

                {/* List Actions */}
                <Reanimated.View entering={FadeInDown.delay(600).duration(400)} style={styles.listSection}>
                    <TouchableOpacity style={styles.listItem} onPress={() => router.push('/profile/workout-history')}>
                        <View style={styles.listIconBox}>
                            <MaterialCommunityIcons name="file-document-outline" size={24} color={colors.textMuted} />
                        </View>
                        <View style={styles.listContent}>
                            <Text style={styles.listTitle}>Workout history</Text>
                            <Text style={styles.listSubtitle}>176 workouts</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color={colors.text} />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.listItem} onPress={() => router.push('/profile/workout-history')}>
                        <View style={styles.listIconBox}>
                            <MaterialCommunityIcons name="share-outline" size={24} color={colors.textMuted} />
                        </View>
                        <View style={styles.listContent}>
                            <Text style={styles.listTitle}>Shared Programs</Text>
                            <Text style={styles.listSubtitle}>3</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color={colors.text} />
                    </TouchableOpacity>
                </Reanimated.View>

                {/* Programs Section */}
                <Reanimated.View entering={FadeInDown.delay(700).duration(400)} style={styles.programsSection}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Programs by {coachProfile.name.split(' ')[0]}</Text>
                        <TouchableOpacity><Text style={[styles.seeAllText, { color: colors.primary }]}>See all</Text></TouchableOpacity>
                    </View>
                    <View style={styles.programsVerticalList}>
                        {coachProfile.programs?.map((prog) => (
                            <TouchableOpacity 
                                key={prog.id} 
                                style={[styles.programCard, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]} 
                                activeOpacity={0.8}
                                onPress={() => router.push({ pathname: '/programme/programme-detaille', params: { id: prog.id } })}
                            >
                                <View style={styles.programImageContainer}>
                                    <Image source={{ uri: prog.image }} style={styles.programImage} contentFit="cover" />
                                    {/* Level badge */}
                                    <View style={[styles.levelBadge, 
                                        prog.level === 'Beginner' ? styles.levelBeginner :
                                        prog.level === 'Advanced' ? styles.levelAdvanced : styles.levelIntermediate
                                    ]}>
                                        <Text style={styles.levelBadgeText}>{prog.level}</Text>
                                    </View>

                                    {/* Premium badge */}
                                    {prog.isPremium && (
                                        <View style={styles.premiumBadge}>
                                            <Ionicons name="diamond" size={12} color="#FFD700" />
                                            <Text style={styles.premiumBadgeText}>PRO</Text>
                                        </View>
                                    )}

                                    {/* Favorite button */}
                                    {!prog.isPremium && (
                                        <TouchableOpacity
                                            style={styles.favoriteBtn}
                                            onPress={() => toggleFavorite(prog.id)}
                                        >
                                            <Ionicons
                                                name={favorites.includes(prog.id) ? 'heart' : 'heart-outline'}
                                                size={18}
                                                color={favorites.includes(prog.id) ? '#EF4444' : '#FFFFFF'}
                                            />
                                        </TouchableOpacity>
                                    )}

                                    {/* Premium blur overlay for locked content */}
                                    {prog.isPremium && (
                                        <View style={styles.premiumOverlay} />
                                    )}
                                </View>
                                
                                <View style={styles.programInfo}>
                                    <View style={styles.programInfoHeader}>
                                        <Text style={[styles.programTitle, { color: colors.text }]} numberOfLines={2}>{prog.title}</Text>
                                        <View style={styles.programStats}>
                                            <Ionicons name="star" size={14} color="#FFD700" />
                                            <Text style={[styles.programStatText, { color: colors.textMuted }]}>{prog.rating}</Text>
                                        </View>
                                    </View>
                                    
                                    {/* Meta row */}
                                    <View style={styles.programMeta}>
                                        <View style={styles.programMetaItem}>
                                            <Ionicons name="calendar-outline" size={14} color={colors.textMuted} />
                                            <Text style={[styles.programMetaText, { color: colors.textMuted }]}>{prog.duration}</Text>
                                        </View>
                                        <View style={styles.programMetaItem}>
                                            <Ionicons name="barbell-outline" size={14} color={colors.textMuted} />
                                            <Text style={[styles.programMetaText, { color: colors.textMuted }]}>{prog.daysPerWeek}x/week</Text>
                                        </View>
                                        <View style={styles.programMetaItem}>
                                            <Ionicons name="download-outline" size={14} color={colors.textMuted} />
                                            <Text style={[styles.programMetaText, { color: colors.textMuted }]}>{prog.downloads}</Text>
                                        </View>
                                    </View>
                                    
                                    {/* Bouton Utiliser OU Abonnement */}
                                    {prog.isPremium ? (
                                        <TouchableOpacity
                                            style={[styles.subscribeButton, { backgroundColor: colors.background }]}
                                            onPress={() => handleSubscribe(prog)}
                                        >
                                            <Ionicons name="lock-closed" size={16} color="#FFD700" />
                                            <Text style={styles.subscribeButtonText}>
                                                Unlock for {prog.price}$/m
                                            </Text>
                                        </TouchableOpacity>
                                    ) : (
                                        <TouchableOpacity
                                            style={[styles.useProgramButton, { backgroundColor: colors.primary + '15' }]}
                                            onPress={() => handleUseProgram(prog)}
                                        >
                                            <Ionicons name="add-circle" size={18} color={colors.primary} />
                                            <Text style={[styles.useProgramText, { color: colors.primary }]}>Start Program</Text>
                                        </TouchableOpacity>
                                    )}
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>
                </Reanimated.View>

            </ScrollView>
        </SafeAreaView>
    );
}

const makeStyles = (colors: any) => StyleSheet.create({
    root: {
        flex: 1,
        backgroundColor: colors.background,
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
        color: colors.text,
        fontSize: 18,
        fontFamily: Fonts?.semiBold,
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
        borderColor: colors.border,
        borderRadius: 50,
        marginBottom: 12,
    },
    avatarContainer: {
        width: 90,
        height: 90,
        borderRadius: 45,
        overflow: 'hidden',
        backgroundColor: colors.backgroundSecondary,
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
        color: colors.text,
        fontSize: 12,
        fontFamily: Fonts?.bold,
        letterSpacing: 1,
    },
    profileName: {
        color: colors.text,
        fontSize: 24,
        fontFamily: Fonts?.bold,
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
        color: colors.text,
        fontSize: 18,
        fontFamily: Fonts?.bold,
        marginBottom: 4,
    },
    statLabel: {
        color: colors.textMuted,
        fontSize: 13,
        fontFamily: Fonts?.regular,
    },
    statDivider: {
        width: 1,
        height: 20,
        backgroundColor: colors.border,
        marginHorizontal: 10,
    },
    actionButtonsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 24,
    },
    actionButton: {
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 25,
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'center',
        minWidth: 130,
    },
    followButton: {
        backgroundColor: colors.primary,
    },
    followingButton: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: colors.border,
    },
    actionButtonText: {
        fontSize: 15,
        fontFamily: Fonts?.bold,
    },
    followButtonText: {
        color: '#FFFFFF',
    },
    followingButtonText: {
        color: colors.text,
    },
    messageButton: {
        backgroundColor: colors.backgroundSecondary,
        borderWidth: 1,
        borderColor: colors.border,
        gap: 8,
    },
    messageButtonText: {
        color: colors.text,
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
        color: colors.text,
        fontSize: 13,
        fontFamily: Fonts?.semiBold,
    },
    socialDivider: {
        width: 1,
        height: 12,
        backgroundColor: colors.border,
        marginHorizontal: 12,
    },
    mainDivider: {
        height: 1,
        backgroundColor: colors.sectionDivider,
        marginVertical: 20,
    },
    chartSection: {
        paddingHorizontal: 20,
    },
    chartDate: {
        color: colors.textMuted,
        fontSize: 14,
        fontFamily: Fonts?.semiBold,
        marginBottom: 4,
    },
    chartTitle: {
        color: colors.text,
        fontSize: 22,
        fontFamily: Fonts?.bold,
        marginBottom: 20,
    },
    chartContainer: {
        height: 180,
        marginBottom: 10,
        position: 'relative',
        justifyContent: 'flex-end',
        overflow: 'hidden',
    },
    bgLine: {
        position: 'absolute',
        left: 0,
        right: 0,
        height: 1,
        backgroundColor: colors.border,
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
        backgroundColor: colors.background,
        borderWidth: 2,
        borderColor: colors.primary,
        position: 'absolute',
    },
    activePointWrapper: {
        position: 'absolute',
        bottom: 100,
        left: '75%',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10,
    },
    activeChartDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: colors.primary,
        borderWidth: 0,
        position: 'relative',
        bottom: 0,
    },
    activeCrosshairVertical: {
        position: 'absolute',
        width: 2,
        height: 140,
        backgroundColor: colors.primary,
        top: -40,
    },
    activeCrosshairHorizontal: {
        position: 'absolute',
        height: 1,
        width: 1000,
        backgroundColor: colors.primary + '40', // 40 for opacity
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
        borderColor: colors.border,
        backgroundColor: colors.backgroundSecondary,
        gap: 6,
    },
    chartTabPillActive: {
        borderColor: colors.primary,
        backgroundColor: colors.primary + '15',
    },
    chartTabText: {
        color: colors.textMuted,
        fontSize: 13,
        fontFamily: Fonts?.semiBold,
    },
    chartTabTextActive: {
        color: colors.primary,
        fontFamily: Fonts?.bold,
    },
    compareContainer: {
        paddingHorizontal: 20,
        marginTop: 24,
    },
    compareBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: colors.backgroundSecondary,
        borderRadius: 12,
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderWidth: 1,
        borderColor: colors.border,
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
        borderColor: colors.background,
    },
    compareText: {
        color: colors.text,
        fontSize: 16,
        fontFamily: Fonts?.semiBold,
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
        color: colors.text,
        fontSize: 16,
        fontFamily: Fonts?.semiBold,
        marginBottom: 4,
    },
    listSubtitle: {
        color: colors.textMuted,
        fontSize: 13,
        fontFamily: Fonts?.regular,
    },
    programsSection: {
        marginTop: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontFamily: Fonts?.bold,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginHorizontal: 20,
        marginBottom: 16,
    },
    seeAllText: {
        fontFamily: Fonts?.bold,
        fontSize: 14,
    },
    programsVerticalList: {
        paddingHorizontal: 20,
        gap: 16,
    },
    programCard: {
        width: '100%',
        borderRadius: 20,
        borderWidth: 1,
        overflow: 'hidden',
    },
    programImageContainer: {
        width: '100%',
        height: 160,
        position: 'relative',
    },
    programImage: {
        width: '100%',
        height: '100%',
    },
    programInfo: {
        padding: 16,
    },
    programInfoHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    programTitle: {
        fontSize: 16,
        fontFamily: Fonts?.bold,
        flex: 1,
        marginRight: 10,
        lineHeight: 22,
    },
    programStats: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: 'rgba(255,215,0,0.1)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    programStatText: {
        fontSize: 12,
        fontFamily: Fonts?.bold,
    },
    useProgramButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        borderRadius: 12,
        marginTop: 16,
        gap: 8,
    },
    useProgramText: {
        fontFamily: Fonts?.bold,
        fontSize: 14,
    },
    levelBadge: {
        position: 'absolute',
        top: 12,
        left: 12,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
    },
    levelBeginner: {
        backgroundColor: '#22C55E',
    },
    levelIntermediate: {
        backgroundColor: '#F59E0B',
    },
    levelAdvanced: {
        backgroundColor: '#EF4444',
    },
    levelBadgeText: {
        color: '#FFFFFF',
        fontFamily: Fonts?.bold,
        fontSize: 11,
    },
    premiumBadge: {
        position: 'absolute',
        top: 12,
        right: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: 'rgba(0,0,0,0.7)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#FFD700',
    },
    premiumBadgeText: {
        color: '#FFD700',
        fontFamily: Fonts?.bold,
        fontSize: 10,
        letterSpacing: 0.5,
    },
    premiumOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 180,
        backgroundColor: 'rgba(0,0,0,0.3)',
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
    },
    favoriteBtn: {
        position: 'absolute',
        bottom: 12,
        right: 12,
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    subscribeButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1.5,
        borderColor: '#FFD700',
        paddingVertical: 12,
        borderRadius: 12,
        marginTop: 16,
        gap: 8,
    },
    subscribeButtonText: {
        color: '#FFD700',
        fontFamily: Fonts?.bold,
        fontSize: 14,
    },
    programMeta: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 8,
    },
    programMetaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    programMetaText: {
        color: colors.textMuted,
        fontFamily: Fonts?.regular,
        fontSize: 12,
    },
});