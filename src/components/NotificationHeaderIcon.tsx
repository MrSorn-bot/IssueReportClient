import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNotification } from '../components/NotificationContext';

export const NotificationHeaderIcon = ({ navigation }: any) => {
  const { hasNewNotification, setHasNewNotification } = useNotification();

  return (
    <TouchableOpacity 
      onPress={() => {
        setHasNewNotification(false); // ✅ ล้างจุดแดงเมื่อกดดู
        navigation.navigate('UserIssueListScreen', { title: 'รายการแจ้งซ่อม', filterStatus: ['All'] });
      }}
      style={styles.container}
    >
      <Ionicons name="notifications-outline" size={24} color="#333" />
      {hasNewNotification && <View style={styles.redDot} />}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: { padding: 5, marginRight: 5 },
  redDot: {
    position: 'absolute',
    right: 6,
    top: 6,
    backgroundColor: '#FF3B30',
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: '#fff'
  }
});