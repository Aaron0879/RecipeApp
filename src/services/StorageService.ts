import AsyncStorage from '@react-native-async-storage/async-storage';
import {Recipe} from '../types/Recipe';

/*
  Uses AsyncStorage for storing and retrieving recipe data
 */
class StorageService {
  private static instance: StorageService;
  private readonly RECIPES_KEY = '@RecipeApp:recipes';

  private constructor() {}


  public static getInstance(): StorageService {
    if (!StorageService.instance) {
      StorageService.instance = new StorageService();
    }
    return StorageService.instance;
  }

  /*
    Save all recipes to AsyncStorage

   */
  public async saveRecipes(recipes: Recipe[]): Promise<void> {
    try {
      const jsonValue = JSON.stringify(recipes);
      await AsyncStorage.setItem(this.RECIPES_KEY, jsonValue);
    } catch (error) {
      console.error('Error saving recipes:', error);
      throw new Error('Failed to save recipes');
    }
  }

  /*
    Load all recipes from AsyncStorage
   
   */
  public async loadRecipes(): Promise<Recipe[]> {
    try {
      const jsonValue = await AsyncStorage.getItem(this.RECIPES_KEY);
      return jsonValue != null ? JSON.parse(jsonValue) : [];
    } catch (error) {
      console.error('Error loading recipes:', error);
      return [];
    }
  }

  /*
    Clear all recipes from storage
   */
  public async clearRecipes(): Promise<void> {
    try {
      await AsyncStorage.removeItem(this.RECIPES_KEY);
    } catch (error) {
      console.error('Error clearing recipes:', error);
      throw new Error('Failed to clear recipes');
    }
  }

  /*
    Check if recipes exist in storage
   */
  public async hasRecipes(): Promise<boolean> {
    try {
      const jsonValue = await AsyncStorage.getItem(this.RECIPES_KEY);
      return jsonValue !== null;
    } catch (error) {
      console.error('Error checking recipes:', error);
      return false;
    }
  }
}

export default StorageService;
