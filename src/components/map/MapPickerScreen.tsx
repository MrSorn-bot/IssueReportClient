import React, { useState, useRef, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, Alert } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, MapPressEvent } from 'react-native-maps';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';

export default function MapPickerScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const mapRef = useRef<MapView>(null);

  // ✅ 1. ค่า Default: มรภ.กาญจนบุรี (KRU)
  const KRU_LAT = 14.0590;
  const KRU_LNG = 99.4255;

  // ✅ 2. รับค่าพิกัดสถานที่หลัก (Reference Location) เช่น ตึก 1, โรงอาหาร
  const baseLat = route.params?.baseLat;
  const baseLng = route.params?.baseLng;
  const baseName = route.params?.baseName;

  // ✅ 3. Logic การตั้งจุดเริ่มต้นกล้อง (Priorities):
  //    - ถ้ามี "จุดเกิดเหตุเดิม" (initialLat) -> ไปที่นั่น
  //    - ถ้าไม่มี แต่มี "สถานที่หลัก" (baseLat) -> ไปที่สถานที่หลัก
  //    - ถ้าไม่มีอะไรเลย -> ไปที่ KRU
  const startLat = route.params?.initialLat || baseLat || KRU_LAT;
  const startLng = route.params?.initialLng || baseLng || KRU_LNG;

  // State สำหรับหมุดจุดเกิดเหตุ (สีแดง)
  const [selectedCoord, setSelectedCoord] = useState({
    latitude: route.params?.initialLat || startLat,
    longitude: route.params?.initialLng || startLng,
  });

  const handleGetMyLocation = async () => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'ต้องการสิทธิ์เข้าถึงตำแหน่งเพื่อระบุพิกัด');
        return;
      }

      let location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;

      setSelectedCoord({ latitude, longitude });

      mapRef.current?.animateToRegion({
        latitude,
        longitude,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
      });

    } catch (error) {
      Alert.alert('Error', 'ไม่สามารถระบุตำแหน่งได้');
    }
  };

  const handleMapPress = (e: MapPressEvent) => {
    setSelectedCoord(e.nativeEvent.coordinate);
  };

  const handleConfirm = () => {
    if (route.params?.onSelectLocation) {
      route.params.onSelectLocation({
        latitude: selectedCoord.latitude,
        longitude: selectedCoord.longitude,
      });
    }
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={{
          latitude: startLat,
          longitude: startLng,
          latitudeDelta: 0.005, // ซูมใกล้หน่อยจะได้เห็นชัด
          longitudeDelta: 0.005,
        }}
        onPress={handleMapPress}
        showsUserLocation={true}
        showsMyLocationButton={false}
      >
        {/* ✅✅ หมุดที่ 1: สถานที่หลัก (Reference Marker) - สีน้ำเงิน/จางๆ */}
        {/* แสดงเฉพาะเมื่อมีการส่งค่า baseLat มา และไม่ใช่ 0 */}
        {(baseLat && baseLng && baseLat !== 0) && (
            <Marker 
                coordinate={{ latitude: baseLat, longitude: baseLng }}
                pinColor="blue" // หรือใช้ icon ที่ต่างกัน
                title={baseName || "สถานที่หลัก"}
                description="จุดอ้างอิงสถานที่"
                opacity={0.6} // จางลงหน่อย ไม่ให้แย่งซีน
                tappable={false} // ไม่ต้องให้กดเล่น
            />
        )}

        {/* ✅✅ หมุดที่ 2: จุดเกิดเหตุ (Target Marker) - สีแดง */}
        <Marker 
            coordinate={selectedCoord} 
            pinColor="red"
            title="จุดเกิดเหตุ"
            description="เลื่อนหมุดนี้ไปยังจุดที่ต้องการแจ้งซ่อม"
        />
      </MapView>

      <TouchableOpacity style={styles.myLocationBtn} onPress={handleGetMyLocation}>
        <Ionicons name="navigate" size={24} color="#007AFF" />
      </TouchableOpacity>

      <View style={styles.footer}>
        <Text style={styles.coordText}>
           Lat: {selectedCoord.latitude.toFixed(6)}, Lng: {selectedCoord.longitude.toFixed(6)}
        </Text>
        <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirm}>
          <Ionicons name="checkmark-circle" size={24} color="#fff" style={{marginRight:5}} />
          <Text style={styles.btnText}>ยืนยันตำแหน่งนี้</Text>
        </TouchableOpacity>
      </View>
      
      <TouchableOpacity style={styles.closeBtn} onPress={() => navigation.goBack()}>
        <Ionicons name="close" size={24} color="#333" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  footer: {
    position: 'absolute', bottom: 30, left: 20, right: 20,
    backgroundColor: 'white', padding: 15, borderRadius: 10,
    elevation: 5, alignItems: 'center'
  },
  coordText: { marginBottom: 10, color: '#555', fontSize: 12 },
  confirmBtn: {
    backgroundColor: '#007AFF', flexDirection: 'row', alignItems: 'center',
    paddingVertical: 10, paddingHorizontal: 20, borderRadius: 5, width: '100%', justifyContent:'center'
  },
  btnText: { color: 'white', fontWeight: 'bold' },
  closeBtn: {
    position: 'absolute', top: 50, left: 20,
    backgroundColor: 'white', padding: 8, borderRadius: 20, elevation: 3
  },
  myLocationBtn: {
    position: 'absolute', top: 100, right: 20,
    backgroundColor: 'white', padding: 12, borderRadius: 30,
    elevation: 4, shadowColor: '#000', shadowOpacity: 0.2, shadowOffset: { width: 0, height: 2 }
  }
});