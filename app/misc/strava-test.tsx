import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator,
  Platform 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '@/context/theme';
import { Fonts } from '@/constants/theme';
import * as AuthSession from 'expo-auth-session';
import * as SecureStore from 'expo-secure-store';

export default function StravaTestScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const [loading, setLoading] = useState(false);
  const [activities, setActivities] = useState<any[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  
  const clientId = process.env.EXPO_PUBLIC_STRAVA_CLIENT_ID || '';
  const clientSecret = process.env.EXPO_PUBLIC_STRAVA_CLIENT_SECRET || '';
  const redirectUri = AuthSession.makeRedirectUri();

  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId,
      scopes: ['activity:read_all', 'profile:read_all'],
      redirectUri,
      responseType: AuthSession.ResponseType.Code,
    },
    {
      authorizationEndpoint: 'https://www.strava.com/oauth/mobile/authorize',
      tokenEndpoint: 'https://www.strava.com/oauth/token',
    }
  );

  useEffect(() => {
    const checkToken = async () => {
      const savedToken = await SecureStore.getItemAsync('strava_access_token');
      if (savedToken) {
        setToken(savedToken);
        fetchActivitiesWithToken(savedToken);
      }
    };
    checkToken();
  }, []);

  useEffect(() => {
    if (response?.type === 'success') {
      const { code } = response.params;
      fetchStravaData(code);
    } else if (response?.type === 'error') {
      setErrorMsg(response.error?.message || 'Erreur d\'authentification');
    }
  }, [response]);

  const fetchStravaData = async (authCode: string) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      // 1. Échanger le code contre un Access Token
      const tokenRes = await fetch('https://www.strava.com/oauth/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: clientId,
          client_secret: clientSecret,
          code: authCode,
          grant_type: 'authorization_code',
        }),
      });

      const tokenData = await tokenRes.json();
      
      if (!tokenData.access_token) {
        throw new Error('Impossible de récupérer le token d\'accès');
      }

      const accessToken = tokenData.access_token;
      setToken(accessToken);
      await SecureStore.setItemAsync('strava_access_token', accessToken);

      fetchActivitiesWithToken(accessToken);
    } catch (error: any) {
      console.error('Erreur Strava auth:', error);
      setErrorMsg(error.message || 'Erreur lors de l\'authentification');
      setLoading(false);
    }
  };

  const fetchActivitiesWithToken = async (accessToken: string) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);
      const afterTimestamp = Math.floor(startOfMonth.getTime() / 1000);

      const activitiesRes = await fetch(`https://www.strava.com/api/v3/athlete/activities?after=${afterTimestamp}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (activitiesRes.status === 401) {
        await SecureStore.deleteItemAsync('strava_access_token');
        setToken(null);
        throw new Error('Session expirée, veuillez vous reconnecter.');
      }

      const activitiesData = await activitiesRes.json();
      
      if (Array.isArray(activitiesData)) {
        setActivities(activitiesData);
      } else {
        throw new Error('Format de données invalide reçu de Strava');
      }

    } catch (error: any) {
      console.error('Erreur Strava:', error);
      setErrorMsg(error.message || 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await SecureStore.deleteItemAsync('strava_access_token');
    setToken(null);
    setActivities([]);
  };

  const fetchActivityDetails = async (id: number) => {
    if (!token) return;
    try {
      setLoading(true);
      const res = await fetch(`https://www.strava.com/api/v3/activities/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      
      const details = [
        `Temps de mouvement: ${Math.floor(data.moving_time / 60)} min`,
        `Dénivelé: ${data.total_elevation_gain || 0} m`,
        `Vitesse max: ${data.max_speed || 0} m/s`,
        `Calories: ${data.calories || 'Non dispo'}`
      ].join('\n');
      
      alert(`Détails: ${data.name}\n\n${details}`);
    } catch (e) {
      alert("Erreur lors de la récupération des détails");
    } finally {
      setLoading(false);
    }
  };

  const renderActivity = ({ item }: { item: any }) => {
    const distanceKm = (item.distance / 1000).toFixed(2);
    const date = new Date(item.start_date).toLocaleDateString('fr-FR');
    
    // Icon based on type
    let iconName = 'run';
    if (item.type === 'Ride') iconName = 'bike';
    else if (item.type === 'Swim') iconName = 'swim';
    else if (item.type === 'WeightTraining') iconName = 'dumbbell';

    return (
      <TouchableOpacity 
        style={styles.activityCard}
        onPress={() => fetchActivityDetails(item.id)}
      >
        <View style={styles.iconContainer}>
          <MaterialCommunityIcons name={iconName as any} size={28} color={colors.primary} />
        </View>
        <View style={styles.activityInfo}>
          <Text style={styles.activityName}>{item.name}</Text>
          <Text style={styles.activityDate}>{date} • {item.type}</Text>
        </View>
        <View style={styles.activityStats}>
          <Text style={styles.activityDistance}>{distanceKm} km</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Test Strava API</Text>
        <View style={{ flex: 1 }} />
        {token && (
          <TouchableOpacity onPress={handleLogout}>
            <MaterialCommunityIcons name="logout" size={24} color="#FF3B30" />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.content}>
        {!activities.length && !loading && (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="run" size={64} color="#FC4C02" />
            <Text style={styles.emptyTitle}>Vos activités du mois</Text>
            <Text style={styles.emptySubtitle}>Connectez-vous pour voir vos activités Strava depuis le 1er du mois en cours.</Text>
            
            <TouchableOpacity 
              style={styles.connectButton}
              onPress={() => promptAsync()}
              disabled={!request}
            >
              <Text style={styles.connectButtonText}>Connecter Strava</Text>
            </TouchableOpacity>

            {errorMsg && (
              <Text style={styles.errorText}>{errorMsg}</Text>
            )}
          </View>
        )}

        {loading && (
          <View style={styles.loadingState}>
            <ActivityIndicator size="large" color="#FC4C02" />
            <Text style={styles.loadingText}>Récupération des données...</Text>
          </View>
        )}

        {activities.length > 0 && !loading && (
          <>
            <View style={styles.summaryContainer}>
              <Text style={styles.summaryText}>{activities.length} activités ce mois-ci</Text>
            </View>
            <FlatList
              data={activities}
              keyExtractor={(item) => item.id.toString()}
              renderItem={renderActivity}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
            />
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>['colors']) {
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: 15,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    backButton: {
      marginRight: 20,
    },
    headerTitle: {
      color: colors.text,
      fontSize: 20,
      fontFamily: Fonts.bold,
    },
    content: {
      flex: 1,
    },
    emptyState: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 30,
    },
    emptyTitle: {
      color: colors.text,
      fontSize: 22,
      fontFamily: Fonts.bold,
      marginTop: 20,
      marginBottom: 10,
    },
    emptySubtitle: {
      color: colors.textMuted,
      fontSize: 16,
      fontFamily: Fonts.regular,
      textAlign: 'center',
      marginBottom: 30,
    },
    connectButton: {
      backgroundColor: '#FC4C02', // Strava orange
      paddingHorizontal: 30,
      paddingVertical: 15,
      borderRadius: 25,
    },
    connectButtonText: {
      color: 'white',
      fontSize: 16,
      fontFamily: Fonts.bold,
    },
    errorText: {
      color: "#FF3B30",
      marginTop: 20,
      textAlign: 'center',
      fontFamily: Fonts.regular,
    },
    loadingState: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    loadingText: {
      color: colors.text,
      marginTop: 15,
      fontFamily: Fonts.regular,
    },
    summaryContainer: {
      padding: 20,
      backgroundColor: colors.backgroundSecondary,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    summaryText: {
      color: colors.text,
      fontSize: 16,
      fontFamily: Fonts.bold,
    },
    listContent: {
      padding: 20,
    },
    activityCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.card,
      padding: 15,
      borderRadius: 15,
      marginBottom: 15,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 5,
      elevation: 2,
    },
    iconContainer: {
      width: 50,
      height: 50,
      borderRadius: 25,
      backgroundColor: colors.backgroundSecondary,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 15,
    },
    activityInfo: {
      flex: 1,
    },
    activityName: {
      color: colors.text,
      fontSize: 16,
      fontFamily: Fonts.bold,
      marginBottom: 4,
    },
    activityDate: {
      color: colors.textMuted,
      fontSize: 13,
      fontFamily: Fonts.regular,
    },
    activityStats: {
      alignItems: 'flex-end',
    },
    activityDistance: {
      color: colors.text,
      fontSize: 16,
      fontFamily: Fonts.bold,
    },
  });
}
