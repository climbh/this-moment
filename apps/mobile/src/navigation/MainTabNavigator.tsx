import React, { useRef } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ThemeFeedScreen } from '../screens/ThemeFeedScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { MainTabParamList } from '../types/navigation';
import { Home, User } from 'lucide-react-native';
import { DeviceEventEmitter, Platform } from 'react-native';

const Tab = createBottomTabNavigator<MainTabParamList>();

export const MainTabNavigator = () => {
  const lastFeedPress = useRef(0);

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#8FB4A0',
        tabBarInactiveTintColor: '#C4D7CC',
        tabBarStyle: {
          borderTopWidth: 0,
          backgroundColor: '#FFFFFF',
          elevation: 0,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.02,
          shadowRadius: 8,
          height: Platform.OS === 'ios' ? 88 : 60,
          paddingTop: 8,
          paddingBottom: Platform.OS === 'ios' ? 28 : 8,
        },
        tabBarLabelStyle: {
          fontFamily: 'Georgia',
          fontSize: 10,
          marginTop: -4,
        },
      }}
    >
      <Tab.Screen 
        name="Feed" 
        component={ThemeFeedScreen} 
        options={{
          tabBarLabel: '首页',
          tabBarIcon: ({ color, size }) => <Home color={color} size={size} />,
        }}
        listeners={({ navigation }) => ({
          tabPress: () => {
            if (navigation.isFocused()) {
              const now = Date.now();
              if (now - lastFeedPress.current < 300) {
                DeviceEventEmitter.emit('tabPressFeed');
              }
              lastFeedPress.current = now;
            } else {
              lastFeedPress.current = 0;
            }
          },
        })}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{
          tabBarLabel: '我的',
          tabBarIcon: ({ color, size }) => <User color={color} size={size} />,
        }}
      />
    </Tab.Navigator>
  );
};
