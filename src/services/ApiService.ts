/*
  ApiService handles TheMealDB

 */

export interface MealDBCategory {
  idCategory: string;
  strCategory: string;
  strCategoryThumb: string;
  strCategoryDescription: string;
}

export interface MealDBRecipe {
  idMeal: string;
  strMeal: string;
  strCategory: string;
  strArea: string;
  strInstructions: string;
  strMealThumb: string;
  strTags: string | null;
  strYoutube: string;

  strIngredient1: string;
  strIngredient2: string;
  strIngredient3: string;
  strIngredient4: string;
  strIngredient5: string;
  strIngredient6: string;
  strIngredient7: string;
  strIngredient8: string;
  strIngredient9: string;
  strIngredient10: string;
  strIngredient11: string;
  strIngredient12: string;
  strIngredient13: string;
  strIngredient14: string;
  strIngredient15: string;
  strIngredient16: string;
  strIngredient17: string;
  strIngredient18: string;
  strIngredient19: string;
  strIngredient20: string;

  strMeasure1: string;
  strMeasure2: string;
  strMeasure3: string;
  strMeasure4: string;
  strMeasure5: string;
  strMeasure6: string;
  strMeasure7: string;
  strMeasure8: string;
  strMeasure9: string;
  strMeasure10: string;
  strMeasure11: string;
  strMeasure12: string;
  strMeasure13: string;
  strMeasure14: string;
  strMeasure15: string;
  strMeasure16: string;
  strMeasure17: string;
  strMeasure18: string;
  strMeasure19: string;
  strMeasure20: string;
}

export interface MealDBRecipeSummary {
  strMeal: string;
  strMealThumb: string;
  idMeal: string;
}

class ApiService {
  private static instance: ApiService;
  private readonly BASE_URL = 'https://www.themealdb.com/api/json/v1/1';
  private readonly TIMEOUT = 10000;

  private constructor() {}

  public static getInstance(): ApiService {
    if (!ApiService.instance) {
      ApiService.instance = new ApiService();
    }
    return ApiService.instance;
  }

  /*
    Fetch with timeout
   */
  private async fetchWithTimeout(url: string, timeout = this.TIMEOUT): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }

  /*
    recipe categories
   */
  public async getCategories(): Promise<MealDBCategory[]> {
    try {
      const response = await this.fetchWithTimeout(`${this.BASE_URL}/categories.php`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.categories || [];
    } catch (error) {
      console.error('Error fetching categories:', error);
      throw new Error('Failed to fetch recipe categories from API');
    }
  }

  /*
    Get recipes by category
   */
  public async getRecipesByCategory(category: string): Promise<MealDBRecipeSummary[]> {
    try {
      const response = await this.fetchWithTimeout(
        `${this.BASE_URL}/filter.php?c=${encodeURIComponent(category)}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.meals || [];
    } catch (error) {
      console.error(`Error fetching recipes for category ${category}:`, error);
      throw new Error(`Failed to fetch recipes for category: ${category}`);
    }
  }

  /*
    Get recipe details by ID
   */
  public async getRecipeById(id: string): Promise<MealDBRecipe | null> {
    try {
      const response = await this.fetchWithTimeout(
        `${this.BASE_URL}/lookup.php?i=${encodeURIComponent(id)}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.meals && data.meals.length > 0 ? data.meals[0] : null;
    } catch (error) {
      console.error(`Error fetching recipe ${id}:`, error);
      throw new Error(`Failed to fetch recipe details for ID: ${id}`);
    }
  }

  /*
    Search recipes by name
   */
  public async searchRecipes(query: string): Promise<MealDBRecipe[]> {
    try {
      const response = await this.fetchWithTimeout(
        `${this.BASE_URL}/search.php?s=${encodeURIComponent(query)}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.meals || [];
    } catch (error) {
      console.error(`Error searching recipes for "${query}":`, error);
      throw new Error(`Failed to search recipes for: ${query}`);
    }
  }

  /*
   Get random recipe
   */
  public async getRandomRecipe(): Promise<MealDBRecipe | null> {
    try {
      const response = await this.fetchWithTimeout(`${this.BASE_URL}/random.php`);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.meals && data.meals.length > 0 ? data.meals[0] : null;
    } catch (error) {
      console.error('Error fetching random recipe:', error);
      throw new Error('Failed to fetch random recipe');
    }
  }
}

export default ApiService;
