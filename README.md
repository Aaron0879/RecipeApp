# Recipe App - React Native with Expo

A Recipe Management app built with React Native, Expo, and TypeScript.

## Features

✅ Authentication (Login/Signup with encryption)  
✅ Add, Edit, Delete recipes  
✅ Filter recipes by type  
✅ Browse online recipes from TheMealDB API  
✅ Favorite recipes  
✅ Data persistence with AsyncStorage  
✅ Secure token storage with expo-secure-store  

## Tech Stack

- React Native + Expo
- TypeScript
- React Context API (Authentication)
- MobX (State Management)
- AsyncStorage (Data Persistence)
- React Navigation
- TheMealDB API

## Installation

```bash
npm install
```

## Run the App

```bash
npx expo start
```

Scan QR code with Expo Go app to test on your device.

## Project Structure

```
src/
├── components/        # Reusable components
├── context/          # Global state (Auth)
├── screens/          # Screen components
├── services/         # Business logic
├── stores/           # MobX stores (Favorites)
├── types/            # TypeScript interfaces
├── styles/           # Theme and styling
└── data/             # Static data
```

## Key Features

- **Authentication**: Secure login/signup with SHA-256 hashing
- **API Integration**: TheMealDB API for online recipes
- **State Management**: MobX for favorites, Context API for auth
- **User-Specific Data**: Each user has their own recipes
- **Favorites System**: Save favorite recipes locally
- **Sample Recipes**: 8 pre-loaded recipes for all users

## License

Educational project
