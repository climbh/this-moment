import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context'

import { ArrowLeft, Feather } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';

export const AboutScreen = () => {
  const navigation = useNavigation();

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.iconButton}
        >
          <ArrowLeft color="#1F2937" size={24} />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {/* Logo Area */}
        <View style={styles.logoContainer}>
          <Feather color="#8FB4A0" size={64} />
          <Text style={styles.appName}>这一刻</Text>
          <Text style={styles.version}>Version 1.0.0</Text>
        </View>

        {/* Slogan */}
        <Text style={styles.slogan} />

        {/* Info Items */}
        <View style={styles.infoContainer}>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>开发者</Text>
            <Text style={styles.infoValue}>ClimnbH</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>联系我</Text>
            <Text style={styles.infoValue}>climbh.me@qq.com</Text>
          </View>
        </View>

        {/* Copyright */}
        <View style={styles.footer}>
          <Text style={styles.copyright}>
            © 2026 这一刻 App. All rights reserved.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  iconButton: {
    padding: 8,
    marginLeft: -8,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 40,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  appName: {
    fontSize: 28,
    fontWeight: '600',
    color: '#1F2937',
    marginTop: 16,
    fontFamily: 'Georgia',
    letterSpacing: 2,
  },
  version: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 8,
  },
  slogan: {
    fontSize: 18,
    color: '#4B5563',
    textAlign: 'center',
    lineHeight: 28,
    fontFamily: 'Georgia',
    marginBottom: 60,
    fontStyle: 'italic',
  },
  infoContainer: {
    width: '100%',
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  infoLabel: {
    fontSize: 16,
    color: '#6B7280',
  },
  infoValue: {
    fontSize: 16,
    color: '#374151',
    fontWeight: '500',
  },
  footer: {
    position: 'absolute',
    bottom: 40,
  },
  copyright: {
    fontSize: 12,
    color: '#D1D5DB',
  },
});
