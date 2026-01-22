import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HomeScreen } from '../screens/HomeScreen';
import { CreateScreen } from '../screens/CreateScreen';
import { PostDetailScreen } from '../screens/PostDetailScreen';
import { SavedPostsScreen } from '../screens/SavedPostsScreen';
import { AboutScreen } from '../screens/AboutScreen';
import { PastThemesScreen } from '../screens/PastThemesScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { MainTabNavigator } from './MainTabNavigator';
import { RootStackParamList } from '../types/navigation';
import { useAuth } from '../context/AuthContext';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const AppNavigator = () => {
  const { userToken } = useAuth();

  return (
    <NavigationContainer>
      <Stack.Navigator 
        screenOptions={{
          headerShown: false, // 默认隐藏标题栏，追求沉浸式
          contentStyle: { backgroundColor: '#FFFFFF' }, // 默认白底
        }}
      >
        {userToken == null ? (
          // 未登录状态
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        ) : (
          // 已登录状态
          <>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Main" component={MainTabNavigator} />
            <Stack.Screen 
              name="Create" 
              component={CreateScreen} 
              options={{ presentation: 'fullScreenModal' }} // 创作页通常是模态的
            />
            <Stack.Screen name="PostDetail" component={PostDetailScreen} />
            <Stack.Screen name="SavedPosts" component={SavedPostsScreen} />
            <Stack.Screen name="About" component={AboutScreen} />
            <Stack.Screen name="PastThemes" component={PastThemesScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
