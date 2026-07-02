import { Drawer } from 'expo-router/drawer';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '@/context/theme';
import { Fonts } from '@/constants/theme';
import { DrawerContentScrollView, DrawerItemList, DrawerItem } from '@react-navigation/drawer';
import { useAuth } from '@/context/auth';
import { useRouter, Link } from 'expo-router';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';

function DrawerSection({ title, colors }: { title: string, colors: any }) {
  return (
    <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
      {title}
    </Text>
  );
}

function CustomDrawerContent(props: any) {
  const { colors } = useTheme();
  const { signOut } = useAuth();
  const router = useRouter();
  const { t } = useTranslation();

  // Helper function to figure out the active route
  const currentRouteName = props.state.routes[props.state.index].name;
  
  // Since we use dynamic routes, [id] handles multiple screens.
  // We have to extract the actual param to see which feature is active.
  const activeParams = props.state.routes[props.state.index].params;
  const activeId = activeParams?.id || currentRouteName;

  const NavItem = ({ label, icon, routeName, routePath }: { label: string, icon: string, routeName: string, routePath: string }) => {
    const isActive = activeId === routeName;
    return (
      <TouchableOpacity
        style={[
          styles.drawerItem,
          isActive && { backgroundColor: 'rgba(0, 255, 136, 0.1)' }
        ]}
        onPress={() => router.push(routePath as any)}
      >
        <MaterialCommunityIcons 
          name={icon as any} 
          size={24} 
          color={isActive ? colors.primary : colors.text} 
          style={styles.drawerItemIcon} 
        />
        <Text style={[
          styles.drawerItemLabel, 
          { color: isActive ? colors.primary : colors.text },
          isActive && { fontFamily: Fonts.bold }
        ]}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <DrawerContentScrollView {...props} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={[styles.avatar, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
            <MaterialCommunityIcons name="account" size={32} color={colors.primary} />
          </View>
          <Text style={[styles.title, { color: colors.text }]}>{t('coach.drawer.title')}</Text>
        </View>
        
        <View style={styles.menuContainer}>
          <DrawerSection title={t('coach.drawer.sectionCoaching')} colors={colors} />
          <NavItem label={t('coach.drawer.dashboard')} icon="view-dashboard" routeName="(coach-tabs)" routePath="/(coach)" />
          <NavItem label={t('coach.drawer.agenda')} icon="calendar-clock" routeName="agenda" routePath="/(coach)/agenda" />
          
          <DrawerSection title={t('coach.drawer.sectionManagement')} colors={colors} />
          <NavItem label={t('coach.drawer.clients')} icon="account-group" routeName="clients" routePath="/(coach)/clients" />
          <NavItem label={t('coach.drawer.programs')} icon="dumbbell" routeName="programs" routePath="/(coach)/programs" />
          <NavItem label={t('coach.drawer.exercises')} icon="play-box-multiple" routeName="library" routePath="/(coach)/exercice/library" />
          <NavItem label={t('coach.drawer.nutrition')} icon="food-apple" routeName="nutrition" routePath="/(coach)/nutrition/nutrition" />
          
          <View style={styles.divider} />
          
          <DrawerSection title={t('coach.drawer.sectionBusiness')} colors={colors} />
          <NavItem label={t('coach.drawer.revenue')} icon="chart-bar" routeName="analytics" routePath="/(coach)/analytics" />
          
          <View style={styles.divider} />
          
          <DrawerSection title={t('coach.drawer.sectionGeneral')} colors={colors} />
          <NavItem label={t('coach.drawer.settings')} icon="cog" routeName="settings" routePath="/(coach)/settings" />
        </View>

      </DrawerContentScrollView>
      <View style={[styles.footer, { borderTopColor: colors.border }]}>
        <Link href="/(tabs)" asChild replace>
          <TouchableOpacity style={styles.drawerItem}>
            <MaterialCommunityIcons name="run" size={24} color={colors.text} style={styles.drawerItemIcon} />
            <Text style={[styles.drawerItemLabel, { color: colors.text }]}>{t('coach.drawer.sportMode')}</Text>
          </TouchableOpacity>
        </Link>

        <TouchableOpacity
          style={styles.drawerItem}
          onPress={async () => {
            await signOut();
            router.replace('/auth/welcome');
          }}
        >
          <MaterialCommunityIcons name="logout" size={24} color="#ff4444" style={styles.drawerItemIcon} />
          <Text style={[styles.drawerItemLabel, { color: '#ff4444' }]}>{t('coach.drawer.logout')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function CoachDrawerLayout() {
  const { colors } = useTheme();
  
  return (
    <Drawer
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerActiveTintColor: colors.primary,
        drawerActiveBackgroundColor: 'rgba(0, 255, 136, 0.1)',
        drawerInactiveTintColor: colors.text,
        drawerStyle: {
          backgroundColor: colors.background,
        },
        drawerLabelStyle: {
          fontFamily: Fonts.medium,
        },
      }}
    >
      <Drawer.Screen name="(coach-tabs)" />
      <Drawer.Screen name="analytics" />
      <Drawer.Screen name="[id]" />
    </Drawer>
  );
}

const styles = StyleSheet.create({
  header: {
    padding: 20,
    marginBottom: 10,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 20,
    fontFamily: Fonts.bold,
  },
  menuContainer: {
    paddingHorizontal: 10,
    paddingBottom: 20,
  },
  sectionTitle: {
    fontFamily: Fonts.bold,
    fontSize: 12,
    letterSpacing: 1,
    marginLeft: 16,
    marginTop: 24,
    marginBottom: 8,
  },
  drawerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 4,
  },
  drawerItemIcon: {
    marginRight: 16,
  },
  drawerItemLabel: {
    fontFamily: Fonts.medium,
    fontSize: 15,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
    marginHorizontal: 16,
    marginTop: 10,
  },
  footer: {
    borderTopWidth: 1,
    paddingBottom: 20,
    paddingTop: 10,
    paddingHorizontal: 10,
  }
});
