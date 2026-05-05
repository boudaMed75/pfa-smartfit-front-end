import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  FlatList, 
  TouchableOpacity, 
  TextInput, 
  ActivityIndicator, 
  Image,
  Dimensions,
  ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Fonts } from '@/constants/theme';
import { useRouter } from 'expo-router';
import { wgerService } from '@/api-service/exercises/wgerService';
import { WgerExerciseInfo, WgerCategory } from '@/models/exercise';
import Animated, { FadeInDown } from 'react-native-reanimated';

const { width } = Dimensions.get('window');
const COLUMN_COUNT = 2;
const ITEM_WIDTH = (width - 48) / COLUMN_COUNT;

export default function ExerciseLibraryScreen() {
  const router = useRouter();
  const [exercises, setExercises] = useState<WgerExerciseInfo[]>([]);
  const [categories, setCategories] = useState<WgerCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchQuery.trim().length >= 2) {
        handleSearch();
      } else if (searchQuery.trim().length === 0 && !isLoading) {
        handleCategorySelect(selectedCategory);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const loadInitialData = async () => {
    setIsLoading(true);
    try {
      const [cats, exs] = await Promise.all([
        wgerService.getCategories(),
        wgerService.getExercises(1)
      ]);
      setCategories(cats);
      setExercises(exs.results);
      setHasMore(!!exs.next);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async () => {
    setIsLoading(true);
    setPage(1);
    setSelectedCategory(null);
    try {
      const results = await wgerService.searchExercises(searchQuery);
      setExercises(results);
      setHasMore(false); // Search usually returns all matches or paginates differently
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCategorySelect = async (categoryId: number | null) => {
    setSelectedCategory(categoryId);
    setIsLoading(true);
    setPage(1);
    try {
      const exs = await wgerService.getExercises(1, categoryId || undefined);
      setExercises(exs.results);
      setHasMore(!!exs.next);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadMore = async () => {
    if (isFetchingMore || !hasMore) return;

    setIsFetchingMore(true);
    const nextPage = page + 1;
    try {
      const exs = await wgerService.getExercises(nextPage, selectedCategory || undefined);
      setExercises(prev => [...prev, ...exs.results]);
      setPage(nextPage);
      setHasMore(!!exs.next);
    } catch (error) {
      console.error(error);
    } finally {
      setIsFetchingMore(false);
    }
  };

  const renderExerciseItem = ({ item, index }: { item: WgerExerciseInfo; index: number }) => {
    const mainImage = item.images.find(img => img.is_main)?.image || 
                     (item.images.length > 0 ? item.images[0].image : null);

    return (
      <Animated.View entering={FadeInDown.delay(index * 50).duration(400)}>
        <TouchableOpacity 
          style={styles.exerciseCard}
          activeOpacity={0.8}
          onPress={() => {/* Navigate to detail later */}}
        >
          <View style={styles.imageContainer}>
            {mainImage ? (
              <Image source={{ uri: mainImage }} style={styles.exerciseImage} resizeMode="contain" />
            ) : (
              <View style={styles.placeholderImage}>
                <MaterialCommunityIcons name="dumbbell" size={40} color={Colors.dark.textSecondary} />
              </View>
            )}
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryBadgeText}>{item.category.name}</Text>
            </View>
          </View>
          <View style={styles.exerciseContent}>
            <Text style={styles.exerciseName} numberOfLines={2}>{item.name}</Text>
            <View style={styles.musclesRow}>
              {item.muscles.slice(0, 2).map(m => (
                <View key={m.id} style={styles.muscleTag}>
                  <Text style={styles.muscleTagText}>{m.name}</Text>
                </View>
              ))}
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <SafeAreaView style={styles.root}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.dark.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Bibliothèque d'exercices</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchWrapper}>
          <MaterialCommunityIcons name="magnify" size={20} color={Colors.dark.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher un exercice..."
            placeholderTextColor={Colors.dark.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {/* Categories Filter */}
      <View style={styles.categoriesContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesScroll}>
          <TouchableOpacity 
            style={[styles.categoryTab, selectedCategory === null && styles.categoryTabActive]}
            onPress={() => handleCategorySelect(null)}
          >
            <Text style={[styles.categoryTabText, selectedCategory === null && styles.categoryTabTextActive]}>Tous</Text>
          </TouchableOpacity>
          {categories.map(cat => (
            <TouchableOpacity 
              key={cat.id}
              style={[styles.categoryTab, selectedCategory === cat.id && styles.categoryTabActive]}
              onPress={() => handleCategorySelect(cat.id)}
            >
              <Text style={[styles.categoryTabText, selectedCategory === cat.id && styles.categoryTabTextActive]}>{cat.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Exercise List */}
      {isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={Colors.dark.primary} />
          <Text style={styles.loadingText}>Chargement des exercices...</Text>
        </View>
      ) : (
        <FlatList
          data={exercises}
          renderItem={renderExerciseItem}
          keyExtractor={item => item.id.toString()}
          numColumns={COLUMN_COUNT}
          contentContainerStyle={styles.listContent}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={() => (
            isFetchingMore ? <ActivityIndicator style={{ marginVertical: 20 }} color={Colors.dark.primary} /> : null
          )}
          ListEmptyComponent={() => (
            <View style={styles.centerContainer}>
              <MaterialCommunityIcons name="alert-circle-outline" size={48} color={Colors.dark.textSecondary} />
              <Text style={styles.emptyText}>Aucun exercice trouvé</Text>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.dark.glassBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: Fonts.bold,
    color: Colors.dark.text,
  },
  searchContainer: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.dark.glassBg,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    color: Colors.dark.text,
    fontSize: 16,
  },
  categoriesContainer: {
    marginBottom: 16,
  },
  categoriesScroll: {
    paddingHorizontal: 20,
    gap: 10,
  },
  categoryTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.dark.glassBg,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
  },
  categoryTabActive: {
    backgroundColor: Colors.dark.primary,
    borderColor: Colors.dark.primary,
  },
  categoryTabText: {
    color: Colors.dark.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  categoryTabTextActive: {
    color: '#0D1317',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  exerciseCard: {
    width: ITEM_WIDTH,
    backgroundColor: Colors.dark.glassBg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
    margin: 8,
    overflow: 'hidden',
  },
  imageContainer: {
    height: 120,
    backgroundColor: 'white', // Wger images have white background usually
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  exerciseImage: {
    width: '100%',
    height: '100%',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    backgroundColor: Colors.dark.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  categoryBadgeText: {
    color: 'white',
    fontSize: 10,
    fontFamily: Fonts.bold,
  },
  exerciseContent: {
    padding: 12,
    gap: 8,
  },
  exerciseName: {
    fontSize: 14,
    fontFamily: Fonts.bold,
    color: Colors.dark.text,
    height: 40,
  },
  musclesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  muscleTag: {
    backgroundColor: 'rgba(0, 255, 136, 0.1)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 0.5,
    borderColor: 'rgba(0, 255, 136, 0.3)',
  },
  muscleTagText: {
    color: Colors.dark.primary,
    fontSize: 10,
    fontFamily: Fonts.semiBold,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  loadingText: {
    marginTop: 16,
    color: Colors.dark.textSecondary,
    fontSize: 14,
  },
  emptyText: {
    marginTop: 16,
    color: Colors.dark.textSecondary,
    fontSize: 16,
    fontFamily: Fonts.semiBold,
  },
});
