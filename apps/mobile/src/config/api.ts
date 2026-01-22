import { Platform } from 'react-native';

// 简单的 API URL 配置
// Android 模拟器请使用 'http://10.0.2.2:3000'
export const API_URL = Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3003';
