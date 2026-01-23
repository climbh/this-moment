import { NavigatorScreenParams } from '@react-navigation/native';

export type MainTabParamList = {
  Feed: { themeId?: string; themeTitle?: string; themeDesc?: string };
  Profile: undefined;
};

export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Home: undefined;
  Main: NavigatorScreenParams<MainTabParamList>;
  Create: { themeId: string; themeTitle?: string; fromHome?: boolean };
  PostDetail: { postId: string };
  SavedPosts: undefined;
  About: undefined;
  PastThemes: undefined;
};
