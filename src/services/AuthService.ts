import * as Crypto from 'expo-crypto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SessionService from './SessionService';
import {User, LoginCredentials, SignupData, AuthSession} from '../types/User';

/*
 AuthService handles all authentication 

 */
class AuthService {
  private static instance: AuthService;
  private sessionService: SessionService;
  private readonly USERS_KEY = '@RecipeApp:users';

  private constructor() {
    this.sessionService = SessionService.getInstance();
  }

  public static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  private async hashPassword(password: string): Promise<string> {
    return await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      password,
    );
  }


  private async generateToken(userId: string): Promise<string> {
    const timestamp = Date.now();
    const randomPart = Math.random().toString(36).substring(2, 15);
    const tokenData = `${userId}:${timestamp}:${randomPart}`;
    return await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      tokenData,
    );
  }

  private async loadUsers(): Promise<
    Array<{id: string; email: string; name: string; passwordHash: string}>
  > {
    try {
      const usersJson = await AsyncStorage.getItem(this.USERS_KEY);
      return usersJson ? JSON.parse(usersJson) : [];
    } catch (error) {
      console.error('Error loading users:', error);
      return [];
    }
  }

  /*
    Save users to storage
   */
  private async saveUsers(
    users: Array<{
      id: string;
      email: string;
      name: string;
      passwordHash: string;
    }>,
  ): Promise<void> {
    try {
      await AsyncStorage.setItem(this.USERS_KEY, JSON.stringify(users));
    } catch (error) {
      console.error('Error saving users:', error);
      throw new Error('Failed to save users');
    }
  }

  /*
    Sign up new user

   */
  public async signup(data: SignupData): Promise<User> {
    try {

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(data.email)) {
        throw new Error('Invalid email format');
      }


      if (data.password.length < 6) {
        throw new Error('Password must be at least 6 characters');
      }

      const users = await this.loadUsers();

 
      if (users.find(u => u.email.toLowerCase() === data.email.toLowerCase())) {
        throw new Error('Email already registered');
      }


      const passwordHash = await this.hashPassword(data.password);


      const newUser = {
        id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        email: data.email.toLowerCase(),
        name: data.name,
        passwordHash,
      };


      users.push(newUser);
      await this.saveUsers(users);


      const user: User = {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        createdAt: new Date().toISOString(),
      };


      const token = await this.generateToken(user.id);
      const session: AuthSession = {
        user,
        token,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days
      };
      await this.sessionService.saveSession(session);

      return user;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Signup failed');
    }
  }

  /*
    Login user with credentials

   */
  public async login(credentials: LoginCredentials): Promise<User> {
    try {

      const users = await this.loadUsers();


      const user = users.find(
        u => u.email.toLowerCase() === credentials.email.toLowerCase(),
      );

      if (!user) {
        throw new Error('Invalid email or password');
      }

   
      const passwordHash = await this.hashPassword(credentials.password);
      if (passwordHash !== user.passwordHash) {
        throw new Error('Invalid email or password');
      }


      const authenticatedUser: User = {
        id: user.id,
        email: user.email,
        name: user.name,
        createdAt: new Date().toISOString(),
      };


      const token = await this.generateToken(user.id);
      const session: AuthSession = {
        user: authenticatedUser,
        token,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days
      };
      await this.sessionService.saveSession(session);

      return authenticatedUser;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Login failed');
    }
  }

  /*
    Logout current user
   */
  public async logout(): Promise<void> {
    try {
      await this.sessionService.clearSession();
    } catch (error) {
      console.error('Error during logout:', error);
      throw new Error('Logout failed');
    }
  }


  public async isAuthenticated(): Promise<boolean> {
    return await this.sessionService.hasSession();
  }


  public async getCurrentUser(): Promise<User | null> {
    return await this.sessionService.getUser();
  }
}

export default AuthService;
