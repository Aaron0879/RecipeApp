import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
  Alert,
} from 'react-native';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Picker} from '@react-native-picker/picker';
import {MaterialIcons as Icon} from '@expo/vector-icons';
import {observer} from 'mobx-react-lite';
import {Recipe, RecipeType} from '../types/Recipe';
import {RootStackParamList} from '../navigation/types';
import {useAuth} from '../context/AuthContext';
import RecipeManager from '../services/RecipeManager';
import favoritesStore from '../stores/FavoritesStore';
import recipeTypesData from '../data/recipetypes.json';
import {sampleRecipes} from '../data/sampleRecipes';
import {colors, spacing, typography, commonStyles} from '../styles/theme';

type RecipeListNavigationProp = StackNavigationProp<
  RootStackParamList,
  'RecipeList'
>;

const {width} = Dimensions.get('window');
const numColumns = width >= 768 ? 3 : width >= 600 ? 2 : 1;

const RecipeListScreen: React.FC = () => {
  const navigation = useNavigation<RecipeListNavigationProp>();
  const {user, logout} = useAuth();
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [filteredRecipes, setFilteredRecipes] = useState<Recipe[]>([]);
  const [selectedType, setSelectedType] = useState<string>('all');
  const [recipeTypes, setRecipeTypes] = useState<RecipeType[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingApi, setLoadingApi] = useState(false);

  const recipeManager = RecipeManager.getInstance();


  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          try {
            await logout();
          } catch (error) {
            console.error('Logout error:', error);
            Alert.alert('Error', 'Failed to logout');
          }
        },
      },
    ]);
  };


  useEffect(() => {
    setRecipeTypes(recipeTypesData as RecipeType[]);
  }, []);


  const loadRecipes = async (showApiLoading = true) => {
    try {
      setLoading(true);
      
      if (!user) {
        setLoading(false);
        return;
      }
      

      await recipeManager.initializeSampleRecipes(sampleRecipes);
      

      if (showApiLoading) {
        setLoadingApi(true);
      }
      
      const loadedRecipes = await recipeManager.getRecipesByUser(user.id, true);
      setRecipes(loadedRecipes);
      filterRecipes(loadedRecipes, selectedType);
    } catch (error) {
      console.error('Error loading recipes:', error);
      Alert.alert(
        'Network Error',
        'Some recipes from online source may not be available. Showing local recipes only.',
        [{text: 'OK'}]
      );
    } finally {
      setLoading(false);
      setLoadingApi(false);
    }
  };


  const loadLocalRecipes = useCallback(async () => {
    try {
      if (!user) return;
      
      await recipeManager.initializeSampleRecipes(sampleRecipes);
      const localRecipes = await recipeManager.getRecipesByUser(user.id, false);
      

      setRecipes(prevRecipes => {
        const apiRecipes = prevRecipes.filter(r => r.userId === 'api');
        const allRecipes = [...localRecipes, ...apiRecipes];
        filterRecipes(allRecipes, selectedType);
        return allRecipes;
      });
    } catch (error) {
      console.error('Error loading local recipes:', error);
    }
  }, [user, selectedType]);


  useEffect(() => {
    loadRecipes();
  }, []);


  useFocusEffect(
    useCallback(() => {

      if (recipes.length > 0) {
        loadLocalRecipes();
      }
    }, [recipes.length, loadLocalRecipes]),
  );

  // Filter recipes by type or favorites
  const filterRecipes = (allRecipes: Recipe[], typeId: string) => {
    if (typeId === 'all') {
      setFilteredRecipes(allRecipes);
    } else if (typeId === 'favorites') {

      const filtered = allRecipes.filter(recipe => favoritesStore.isFavorite(recipe.id));
      setFilteredRecipes(filtered);
    } else {
      const filtered = allRecipes.filter(recipe => recipe.typeId === typeId);
      setFilteredRecipes(filtered);
    }
  };

  // Handle type filter change
  const handleTypeChange = (typeId: string) => {
    setSelectedType(typeId);
    filterRecipes(recipes, typeId);
  };

  // Handle refresh
  const onRefresh = async () => {
    setRefreshing(true);
    await loadRecipes(false); 
    setRefreshing(false);
  };


  const navigateToDetail = (recipeId: string) => {
    navigation.navigate('RecipeDetail', {recipeId});
  };


  const navigateToAddRecipe = () => {
    navigation.navigate('AddRecipe');
  };

 
  const getTypeName = (typeId: string): string => {
    const type = recipeTypes.find(t => t.id === typeId);
    return type ? type.name : 'Unknown';
  };


  const renderRecipeCard = ({item}: {item: Recipe}) => {
    const isFavorite = favoritesStore.isFavorite(item.id);
    
    return (
      <TouchableOpacity
        style={styles.recipeCard}
        onPress={() => navigateToDetail(item.id)}
        activeOpacity={0.7}>
        <Image source={{uri: item.image}} style={styles.recipeImage} />
        <TouchableOpacity
          style={styles.favoriteButton}
          onPress={() => favoritesStore.toggleFavorite(item.id)}
          activeOpacity={0.7}>
          <Icon
            name={isFavorite ? 'favorite' : 'favorite-border'}
            size={28}
            color={isFavorite ? colors.error : colors.white}
          />
        </TouchableOpacity>
        <View style={styles.recipeContent}>
          <Text style={styles.recipeName} numberOfLines={2}>
            {item.name}
          </Text>
          <Text style={styles.recipeType}>{getTypeName(item.typeId)}</Text>
          <Text style={styles.recipeDescription} numberOfLines={2}>
            {item.description}
          </Text>
          <View style={styles.recipeInfo}>
            <View style={styles.infoItem}>
              <Icon name="schedule" size={16} color={colors.textMuted} />
              <Text style={styles.infoText}>{item.prepTime} min</Text>
            </View>
            <View style={styles.infoItem}>
              <Icon name="people" size={16} color={colors.textMuted} />
              <Text style={styles.infoText}>{item.servings} servings</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };


  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Icon name="restaurant" size={80} color={colors.border} />
      <Text style={styles.emptyText}>No recipes found</Text>
      <Text style={styles.emptySubtext}>
        {selectedType === 'all'
          ? 'Add your first recipe to get started'
          : 'No recipes in this category'}
      </Text>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={commonStyles.container}>
        <View style={[commonStyles.container, commonStyles.centered]}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading recipes...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={commonStyles.container} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerTitle}>My Recipes</Text>
          <Text style={styles.welcomeText}>Welcome, {user?.name}!</Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity
            style={styles.addButton}
            onPress={navigateToAddRecipe}>
            <Icon name="add" size={28} color={colors.white} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Icon name="logout" size={24} color={colors.error} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.filterContainer}>
        <Text style={styles.filterLabel}>Filter by Type:</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={selectedType}
            onValueChange={handleTypeChange}
            style={styles.picker}
            dropdownIconColor={colors.text}
            itemStyle={styles.pickerItem}
            mode="dropdown">
            <Picker.Item 
              label="All Recipes" 
              value="all"
              color={colors.text}
            />
            <Picker.Item 
              label={`❤️ Favorites (${favoritesStore.count})`}
              value="favorites"
              color={colors.error}
            />
            {recipeTypes.map(type => (
              <Picker.Item 
                key={type.id} 
                label={type.name} 
                value={type.id}
                color={colors.text}
              />
            ))}
          </Picker>
        </View>
      </View>

      <View style={styles.statsContainer}>
        <Text style={styles.statsText}>
          Showing {filteredRecipes.length} of {recipes.length} recipes
        </Text>
        {loadingApi && (
          <View style={styles.apiLoadingContainer}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={styles.apiLoadingText}>Loading online recipes...</Text>
          </View>
        )}
      </View>

      <FlatList
        data={filteredRecipes}
        renderItem={renderRecipeCard}
        keyExtractor={item => item.id}
        numColumns={numColumns}
        key={numColumns}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
          />
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    ...typography.h1,
    marginBottom: spacing.xs,
  },
  welcomeText: {
    ...typography.bodySmall,
    color: colors.textMuted,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  addButton: {
    backgroundColor: colors.primary,
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    ...commonStyles.shadow,
  },
  logoutButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterContainer: {
    backgroundColor: colors.white,
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    zIndex: 1000,
    elevation: 5,
  },
  filterLabel: {
    ...typography.body,
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.white,
    overflow: 'hidden',
    height: 50,
  },
  picker: {
    height: 50,
    backgroundColor: colors.white,
    color: colors.text,
    fontSize: 16,
    marginTop: -35,
    marginBottom: 20,
  },
  pickerItem: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
    height: 120,
  },
  statsContainer: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.background,
  },
  statsText: {
    ...typography.bodySmall,
    color: colors.textMuted,
  },
  listContent: {
    padding: spacing.sm,
  },
  recipeCard: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: 12,
    margin: spacing.sm,
    overflow: 'hidden',
    ...commonStyles.shadow,
  },
  recipeImage: {
    width: '100%',
    height: 180,
    backgroundColor: colors.border,
  },
  favoriteButton: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 20,
    padding: spacing.xs,
    zIndex: 1,
  },
  recipeContent: {
    padding: spacing.md,
  },
  recipeName: {
    ...typography.h3,
    marginBottom: spacing.xs,
  },
  recipeType: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
  },
  recipeDescription: {
    ...typography.bodySmall,
    marginBottom: spacing.md,
  },
  recipeInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoText: {
    ...typography.caption,
    marginLeft: spacing.xs,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl * 2,
  },
  emptyText: {
    ...typography.h2,
    marginTop: spacing.md,
    color: colors.textLight,
  },
  emptySubtext: {
    ...typography.body,
    marginTop: spacing.sm,
    color: colors.textMuted,
    textAlign: 'center',
  },
  loadingText: {
    ...typography.body,
    marginTop: spacing.md,
    color: colors.textLight,
  },
  apiLoadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  apiLoadingText: {
    ...typography.caption,
    marginLeft: spacing.xs,
    color: colors.textMuted,
    fontStyle: 'italic',
  },
});


export default observer(RecipeListScreen);
