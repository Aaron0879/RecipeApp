import {Recipe, RecipeFormData} from '../types/Recipe';
import {MealDBRecipe, MealDBCategory} from '../services/ApiService';
import {RecipeType} from '../types/Recipe';

/*
  ApiMapper converts TheMealDB API responses 
 */
class ApiMapper {
  /*
    Convert MealDB recipe
   */
  public static mealDBToRecipe(meal: MealDBRecipe, userId: string = 'api'): Recipe {
   
    const ingredients: string[] = [];
    for (let i = 1; i <= 20; i++) {
      const ingredient = meal[`strIngredient${i}` as keyof MealDBRecipe];
      const measure = meal[`strMeasure${i}` as keyof MealDBRecipe];
      
      if (ingredient && ingredient.trim()) {
        const ingredientText = measure && measure.trim() 
          ? `${measure.trim()} ${ingredient.trim()}`
          : ingredient.trim();
        ingredients.push(ingredientText);
      }
    }

    // Split instructions 
    const steps = meal.strInstructions
      .split(/\r\n|\n|\.\s+/)
      .map(step => step.trim())
      .filter(step => step.length > 0);

    // Map category to our typeId 
    const typeId = this.mapCategoryToTypeId(meal.strCategory);

    return {
      id: `api_${meal.idMeal}`,
      userId: userId,
      name: meal.strMeal,
      typeId: typeId,
      image: meal.strMealThumb,
      description: `${meal.strArea} ${meal.strCategory} recipe`,
      ingredients: ingredients,
      steps: steps,
      prepTime: 0, 
      servings: 4, 
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  /*
    Map MealDB category to our recipe type ID
   */
  private static mapCategoryToTypeId(category: string): string {
    const categoryMap: {[key: string]: string} = {
      'Beef': 'dinner',
      'Chicken': 'dinner',
      'Dessert': 'dessert',
      'Lamb': 'dinner',
      'Miscellaneous': 'lunch',
      'Pasta': 'dinner',
      'Pork': 'dinner',
      'Seafood': 'dinner',
      'Side': 'appetizer',
      'Starter': 'appetizer',
      'Vegan': 'vegetarian',
      'Vegetarian': 'vegetarian',
      'Breakfast': 'breakfast',
      'Goat': 'dinner',
    };

    // default to 'dinner' 
    return categoryMap[category] || 'dinner';
  }

  /*
    Convert MealDB category to our RecipeType format
   */
  public static mealDBCategoryToRecipeType(category: MealDBCategory): RecipeType {
    return {
      id: category.strCategory.toLowerCase(),
      name: category.strCategory,
      description: category.strCategoryDescription || `Delicious ${category.strCategory} recipes`,
    };
  }

  /*
    Get icon name for category
   */
  private static getCategoryIcon(category: string): string {
    const iconMap: {[key: string]: string} = {
      'Beef': 'food-steak',
      'Chicken': 'food-drumstick',
      'Dessert': 'cake',
      'Lamb': 'food-steak',
      'Miscellaneous': 'food-variant',
      'Pasta': 'pasta',
      'Pork': 'food-steak',
      'Seafood': 'fish',
      'Side': 'food-apple',
      'Starter': 'food-fork-drink',
      'Vegan': 'leaf',
      'Vegetarian': 'food-apple',
      'Breakfast': 'coffee',
      'Goat': 'food-steak',
    };

    return iconMap[category] || 'food-variant';
  }

  /*
    Get color for category
   */
  private static getCategoryColor(category: string): string {
    const colorMap: {[key: string]: string} = {
      'Beef': '#D32F2F',
      'Chicken': '#F57C00',
      'Dessert': '#C2185B',
      'Lamb': '#5D4037',
      'Miscellaneous': '#616161',
      'Pasta': '#FBC02D',
      'Pork': '#E64A19',
      'Seafood': '#0288D1',
      'Side': '#7CB342',
      'Starter': '#00897B',
      'Vegan': '#388E3C',
      'Vegetarian': '#689F38',
      'Breakfast': '#FF6F00',
      'Goat': '#6D4C41',
    };

    return colorMap[category] || '#FF6B35';
  }
}

export default ApiMapper;
