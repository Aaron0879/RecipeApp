import {Recipe, RecipeFormData} from '../types/Recipe';
import StorageService from './StorageService';
import ApiService from './ApiService';
import ApiMapper from '../utils/ApiMapper';

/*
    RecipeManager class handles all recipe CRUD operations

 */
class RecipeManager {
  private static instance: RecipeManager;
  private storageService: StorageService;
  private apiService: ApiService;

  private constructor() {
    this.storageService = StorageService.getInstance();
    this.apiService = ApiService.getInstance();
  }

  public static getInstance(): RecipeManager {
    if (!RecipeManager.instance) {
      RecipeManager.instance = new RecipeManager();
    }
    return RecipeManager.instance;
  }

  /*
    Generate unique ID for recipe
   */
  private generateId(): string {
    return `recipe_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /*
    Get all recipes
   */
  public async getAllRecipes(): Promise<Recipe[]> {
    return await this.storageService.loadRecipes();
  }

  /*
    Get recipes filtered by type
   */
  public async getRecipesByType(typeId: string): Promise<Recipe[]> {
    const allRecipes = await this.getAllRecipes();
    return allRecipes.filter(recipe => recipe.typeId === typeId);
  }

  /*
    Get recipes for specific user 
   */
  public async getRecipesByUser(userId: string, includeApiRecipes: boolean = true): Promise<Recipe[]> {
    const allRecipes = await this.getAllRecipes();
    const userRecipes = allRecipes.filter(recipe => recipe.userId === userId || recipe.userId === 'sample' || recipe.userId === 'api');

    if (includeApiRecipes) {
      try {
        const apiRecipes = await this.fetchApiRecipes();
 
        const allIds = new Set(userRecipes.map(r => r.id));
        const newApiRecipes = apiRecipes.filter(r => !allIds.has(r.id));
        return [...userRecipes, ...newApiRecipes];
      } catch (error) {
        console.log('Failed to fetch API recipes, using local only:', error);
        return userRecipes;
      }
    }
    
    return userRecipes;
  }

  /*
    Fetch recipes from TheMealDB API
   */
  public async fetchApiRecipes(limit: number = 10): Promise<Recipe[]> {
    try {
      const recipes: Recipe[] = [];
      const seenIds = new Set<string>();
      let attempts = 0;
      const maxAttempts = limit * 3; 
      

      while (recipes.length < limit && attempts < maxAttempts) {
        attempts++;
        const meal = await this.apiService.getRandomRecipe();
        
        if (meal && !seenIds.has(meal.idMeal)) {
          seenIds.add(meal.idMeal);
          const recipe = ApiMapper.mealDBToRecipe(meal, 'api');
          recipes.push(recipe);
        }
      }
      
      return recipes;
    } catch (error) {
      console.error('Error fetching API recipes:', error);
      throw error;
    }
  }

  /*
    Search recipes from API
   */
  public async searchApiRecipes(query: string): Promise<Recipe[]> {
    try {
      const meals = await this.apiService.searchRecipes(query);
      return meals.map(meal => ApiMapper.mealDBToRecipe(meal, 'api'));
    } catch (error) {
      console.error('Error searching API recipes:', error);
      return [];
    }
  }

  /*
    Get a single recipe by ID 
   */
  public async getRecipeById(id: string): Promise<Recipe | null> {

    const recipes = await this.getAllRecipes();
    const localRecipe = recipes.find(recipe => recipe.id === id);
    
    if (localRecipe) {
      return localRecipe;
    }
    

    if (id.startsWith('api_')) {
      try {
        const mealId = id.replace('api_', '');
        const meal = await this.apiService.getRecipeById(mealId);
        
        if (meal) {
          return ApiMapper.mealDBToRecipe(meal, 'api');
        }
      } catch (error) {
        console.error('Error fetching API recipe by ID:', error);
      }
    }
    
    return null;
  }

  /*
    Add a new recipe
   */
  public async addRecipe(formData: RecipeFormData, userId: string): Promise<Recipe> {
    const recipes = await this.getAllRecipes();
    
    const newRecipe: Recipe = {
      id: this.generateId(),
      userId: userId,
      ...formData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    recipes.push(newRecipe);
    await this.storageService.saveRecipes(recipes);
    
    return newRecipe;
  }

  /*
    Update an existing recipe
   */
  public async updateRecipe(
    id: string,
    formData: RecipeFormData,
  ): Promise<Recipe | null> {
    const recipes = await this.getAllRecipes();
    const index = recipes.findIndex(recipe => recipe.id === id);

    if (index === -1) {
      return null;
    }

    const updatedRecipe: Recipe = {
      ...recipes[index],
      ...formData,
      updatedAt: new Date().toISOString(),
    };

    recipes[index] = updatedRecipe;
    await this.storageService.saveRecipes(recipes);

    return updatedRecipe;
  }

  /*
    Delete a recipe
   */
  public async deleteRecipe(id: string): Promise<boolean> {
    const recipes = await this.getAllRecipes();
    const filteredRecipes = recipes.filter(recipe => recipe.id !== id);

    if (filteredRecipes.length === recipes.length) {
      return false; 
    }

    await this.storageService.saveRecipes(filteredRecipes);
    return true;
  }

  /*
    Initialize with sample recipes if storage is empty
   */
  public async initializeSampleRecipes(
    sampleRecipes: Recipe[],
  ): Promise<void> {
    const hasRecipes = await this.storageService.hasRecipes();
    if (!hasRecipes) {

      await this.storageService.saveRecipes(sampleRecipes);
    } else {

      await this.updateSampleRecipesUserId(sampleRecipes);
    }
  }

  /*
    Update existing sample recipes 
   */
  private async updateSampleRecipesUserId(sampleRecipes: Recipe[]): Promise<void> {
    const existingRecipes = await this.getAllRecipes();
    const sampleRecipeMap = new Map(sampleRecipes.map(r => [r.id, r]));
    

    const updatedRecipes = existingRecipes.map(recipe => {
      const updatedSample = sampleRecipeMap.get(recipe.id);
      if (updatedSample) {
 
        return updatedSample;
      }
      return recipe;
    });
    

    const existingIds = existingRecipes.map(r => r.id);
    const missingRecipes = sampleRecipes.filter(r => !existingIds.includes(r.id));
    
    await this.storageService.saveRecipes([...updatedRecipes, ...missingRecipes]);
  }

  /*
    Clear all recipes
   */
  public async clearAllRecipes(): Promise<void> {
    await this.storageService.clearRecipes();
  }
}

export default RecipeManager;
