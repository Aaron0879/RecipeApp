import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import {StackScreenProps} from '@react-navigation/stack';
import {SafeAreaView} from 'react-native-safe-area-context';
import {MaterialIcons as Icon} from '@expo/vector-icons';
import {Recipe} from '../types/Recipe';
import {RootStackParamList} from '../navigation/types';
import RecipeManager from '../services/RecipeManager';
import recipeTypesData from '../data/recipetypes.json';
import {colors, spacing, typography, commonStyles} from '../styles/theme';

type Props = StackScreenProps<RootStackParamList, 'RecipeDetail'>;

const RecipeDetailScreen: React.FC<Props> = ({route, navigation}) => {
  const {recipeId} = route.params;
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);

  const recipeManager = RecipeManager.getInstance();

  useEffect(() => {
    loadRecipe();
  }, [recipeId]);

  const loadRecipe = async () => {
    try {
      setLoading(true);
      const loadedRecipe = await recipeManager.getRecipeById(recipeId);
      setRecipe(loadedRecipe);
    } catch (error) {
      console.error('Error loading recipe:', error);
      Alert.alert('Error', 'Failed to load recipe details');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    if (recipe) {
      navigation.navigate('EditRecipe', {recipeId: recipe.id});
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Recipe',
      'Are you sure you want to delete this recipe? This action cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const success = await recipeManager.deleteRecipe(recipeId);
              if (success) {
                Alert.alert('Success', 'Recipe deleted successfully');
                navigation.goBack();
              } else {
                Alert.alert('Error', 'Failed to delete recipe');
              }
            } catch (error) {
              console.error('Error deleting recipe:', error);
              Alert.alert('Error', 'Failed to delete recipe');
            }
          },
        },
      ],
    );
  };

  const getTypeName = (typeId: string): string => {
    const type = recipeTypesData.find(t => t.id === typeId);
    return type ? type.name : 'Unknown';
  };

  if (loading) {
    return (
      <SafeAreaView style={commonStyles.container}>
        <View style={[commonStyles.container, commonStyles.centered]}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (!recipe) {
    return (
      <SafeAreaView style={commonStyles.container}>
        <View style={[commonStyles.container, commonStyles.centered]}>
          <Icon name="error-outline" size={80} color={colors.error} />
          <Text style={styles.errorText}>Recipe not found</Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={commonStyles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerButton}
          onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>

        {recipe.userId !== 'api' && (
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.headerButton} onPress={handleEdit}>
              <Icon name="edit" size={24} color={colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.headerButton} onPress={handleDelete}>
              <Icon name="delete" size={24} color={colors.error} />
            </TouchableOpacity>
          </View>
        )}
      </View>

      <ScrollView style={styles.scrollView}>
        <Image source={{uri: recipe.image}} style={styles.image} />

        <View style={styles.content}>
          <Text style={styles.category}>{getTypeName(recipe.typeId)}</Text>
          <Text style={styles.title}>{recipe.name}</Text>
          <Text style={styles.description}>{recipe.description}</Text>

          <View style={styles.infoRow}>
            <View style={styles.infoCard}>
              <Icon name="schedule" size={24} color={colors.primary} />
              <Text style={styles.infoLabel}>Prep Time</Text>
              <Text style={styles.infoValue}>{recipe.prepTime} min</Text>
            </View>
            <View style={styles.infoCard}>
              <Icon name="people" size={24} color={colors.primary} />
              <Text style={styles.infoLabel}>Servings</Text>
              <Text style={styles.infoValue}>{recipe.servings}</Text>
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Icon name="shopping-cart" size={24} color={colors.primary} />
              <Text style={styles.sectionTitle}>Ingredients</Text>
            </View>
            {recipe.ingredients.map((ingredient, index) => (
              <View key={index} style={styles.listItem}>
                <View style={styles.bullet} />
                <Text style={styles.listItemText}>{ingredient}</Text>
              </View>
            ))}
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Icon name="restaurant" size={24} color={colors.primary} />
              <Text style={styles.sectionTitle}>Steps</Text>
            </View>
            {recipe.steps.map((step, index) => (
              <View key={index} style={styles.stepItem}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>{index + 1}</Text>
                </View>
                <Text style={styles.stepText}>{step}</Text>
              </View>
            ))}
          </View>

          <View style={styles.metadata}>
            <Text style={styles.metadataText}>
              Created: {new Date(recipe.createdAt).toLocaleDateString()}
            </Text>
            <Text style={styles.metadataText}>
              Updated: {new Date(recipe.updatedAt).toLocaleDateString()}
            </Text>
          </View>
        </View>
      </ScrollView>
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
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  scrollView: {
    flex: 1,
  },
  image: {
    width: '100%',
    height: 300,
    backgroundColor: colors.border,
  },
  content: {
    padding: spacing.md,
  },
  category: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginBottom: spacing.xs,
  },
  title: {
    ...typography.h1,
    marginBottom: spacing.sm,
  },
  description: {
    ...typography.body,
    color: colors.textLight,
    marginBottom: spacing.lg,
    lineHeight: 24,
  },
  infoRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  infoCard: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: spacing.md,
    alignItems: 'center',
    ...commonStyles.shadow,
  },
  infoLabel: {
    ...typography.caption,
    marginTop: spacing.sm,
    color: colors.textMuted,
  },
  infoValue: {
    ...typography.h3,
    marginTop: spacing.xs,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.h2,
    marginLeft: spacing.sm,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  bullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
    marginTop: 8,
    marginRight: spacing.md,
  },
  listItemText: {
    ...typography.body,
    flex: 1,
    lineHeight: 24,
  },
  stepItem: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  stepNumberText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  stepText: {
    ...typography.body,
    flex: 1,
    lineHeight: 24,
  },
  metadata: {
    marginTop: spacing.lg,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  metadataText: {
    ...typography.caption,
    marginBottom: spacing.xs,
  },
  errorText: {
    ...typography.h2,
    marginTop: spacing.md,
    color: colors.error,
  },
  backButton: {
    marginTop: spacing.lg,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: 8,
  },
  backButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
});

export default RecipeDetailScreen;
