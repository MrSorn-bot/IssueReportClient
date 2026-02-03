import React from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useGetLocationsQuery } from '../../redux/apis/locationApi';

export default function LocationSelectionMapScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  
  const { onSelect } = route.params; 
  const { data: locationsData } = useGetLocationsQuery();

  // ✅✅ ตั้งค่าเริ่มต้นเป็น "ราชภัฏกาญจนบุรี (KRU)"
  const KRU_LAT = 14.0590;
  const KRU_LNG = 99.4255;

  const handleSelectLocation = (id: number) => {
      if (onSelect) onSelect(id);
      navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <MapView
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={{
          latitude: KRU_LAT,     // เริ่มต้นที่ KRU
          longitude: KRU_LNG,    // เริ่มต้นที่ KRU
          latitudeDelta: 0.02, 
          longitudeDelta: 0.02,
        }}
      >
        {locationsData?.result?.map((loc: any) => (
            (loc.latitude && loc.longitude && loc.latitude !== 0) ? (
                <Marker
                    key={loc.id}
                    coordinate={{
                        latitude: loc.latitude,
                        longitude: loc.longitude,
                    }}
                    onPress={() => handleSelectLocation(loc.id)}
                    tracksViewChanges={false} 
                >
                    <View style={styles.markerContainer}>
                        <View style={styles.labelContainer}>
                            <Text style={styles.labelText}>{loc.name}</Text>
                            <Ionicons name="chevron-forward" size={14} color="#fff" style={{marginLeft: 4}}/>
                        </View>
                        
                        <View style={styles.arrowBorder} />
                        <View style={styles.arrow} />
                        
                        <Ionicons name="location" size={36} color="#E53935" style={{ marginTop: -5 }} />
                    </View>
                </Marker>
            ) : null
        ))}
      </MapView>

      <TouchableOpacity style={styles.closeBtn} onPress={() => navigation.goBack()}>
        <Ionicons name="close" size={24} color="#333" />
      </TouchableOpacity>
      
      <View style={styles.tipBox}>
          <Text style={styles.tipText}>แตะที่ป้ายชื่อสถานที่เพื่อเลือก</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  closeBtn: {
    position: 'absolute', top: 50, left: 20,
    backgroundColor: 'white', padding: 10, borderRadius: 20, elevation: 5
  },
  tipBox: {
      position: 'absolute', bottom: 30, alignSelf:'center',
      backgroundColor: 'rgba(255, 255, 255, 0.9)', padding: 12, borderRadius: 25,
      elevation: 5, shadowColor: '#000', shadowOffset:{width:0, height:2}, shadowOpacity:0.2
  },
  tipText: { color: '#007AFF', fontSize: 14, fontWeight:'bold' },
  markerContainer: { alignItems: 'center', justifyContent: 'center' },
  labelContainer: {
      backgroundColor: '#007AFF', borderRadius: 20, paddingVertical: 8, paddingHorizontal: 12,
      flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#005bb5',
      shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.3, shadowRadius: 4, elevation: 6,
  },
  labelText: { fontSize: 14, fontWeight: 'bold', color: '#fff' },
  arrowBorder: {
      backgroundColor: 'transparent', borderColor: 'transparent', borderTopColor: '#005bb5',
      borderWidth: 8, alignSelf: 'center', marginTop: -1,
  },
  arrow: {
      backgroundColor: 'transparent', borderColor: 'transparent', borderTopColor: '#007AFF',
      borderWidth: 6, alignSelf: 'center', marginTop: -18,
  },
});