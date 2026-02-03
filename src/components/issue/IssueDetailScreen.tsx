import React from 'react';
import { 
  View, Text, Image, ScrollView, StyleSheet, 
  ActivityIndicator, TouchableOpacity, Linking, Platform, Dimensions 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';
import moment from 'moment'; // ถ้ายังไม่ได้ลง: npm install moment

// Styles & Config
import { COLORS } from '../../common'; // ปรับตาม Path จริงของคุณ
import { baseUrlAPI } from '../../common/SD';
import { BackBtn } from '../../ui'; // ปุ่มย้อนกลับที่คุณมี

// API
import { useGetIssueByIdQuery } from '../../redux/apis/issueApi';

const { width } = Dimensions.get('window');

export default function IssueDetailScreen({ route, navigation }: any) {
  const { id } = route.params;

  // ดึงข้อมูลรายละเอียด
  const { data: issueData, isLoading } = useGetIssueByIdQuery(id);
  const issue = issueData?.result;

  // ฟังก์ชันเปิด Google Maps / Apple Maps นำทาง
  const openExternalMap = () => {
    if (!issue?.latitude || !issue?.longitude) return;

    const lat = issue.latitude;
    const lng = issue.longitude;
    const label = issue.title;

    const scheme = Platform.select({ ios: 'maps:0,0?q=', android: 'geo:0,0?q=' });
    const latLng = `${lat},${lng}`;
    const url = Platform.select({
      ios: `${scheme}${label}@${latLng}`,
      android: `${scheme}${latLng}(${label})`
    });

    if (url) {
        Linking.openURL(url);
    }
  };

  // ฟังก์ชัน Helper เลือกสีตามสถานะ
  const getStatusColor = (status: string) => {
    switch(status) {
        case 'Pending': return '#FF9800'; // ส้ม
        case 'Assigned': return '#2196F3'; // ฟ้า
        case 'InProgress': return '#9C27B0'; // ม่วง
        case 'Completed': return '#4CAF50'; // เขียว
        case 'Cancelled': return '#F44336'; // แดง
        default: return '#757575';
    }
  };

  if (isLoading) {
    return (
        <View style={{flex:1, justifyContent:'center', alignItems:'center'}}>
            <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
    );
  }

  if (!issue) {
    return (
        <View style={{flex:1, justifyContent:'center', alignItems:'center'}}>
            <Text>ไม่พบข้อมูลการแจ้งซ่อม</Text>
        </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#f8f9fa' }}>
      
      {/* 1. ส่วนรูปภาพ Cover ด้านบน */}
      <View style={{ height: 250, width: '100%' }}>
        {issue.imagePath ? (
            <Image 
                source={{ uri: `${baseUrlAPI.replace('/api', '')}/${issue.imagePath}` }} 
                style={{ width: '100%', height: '100%' }}
                resizeMode="cover"
            />
        ) : (
            <View style={[styles.imagePlaceholder, {backgroundColor: COLORS.primary}]}>
                <Ionicons name="image-outline" size={60} color="#fff" />
                <Text style={{color:'#fff', marginTop:10}}>ไม่มีรูปภาพ</Text>
            </View>
        )}
        
        {/* ปุ่ม Back ซ้อนอยู่บนรูป */}
        <View style={{ position: 'absolute', top: 50, left: 20 }}>
            <BackBtn onPress={() => navigation.goBack()} />
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        
        {/* 2. เนื้อหาหลัก */}
        <View style={styles.contentContainer}>
            
            {/* Header: Title & Status */}
            <View style={styles.headerRow}>
                <View style={{flex: 1}}>
                    <Text style={styles.title}>{issue.title}</Text>
                    <Text style={styles.date}>
                        แจ้งเมื่อ: {moment(issue.createdAt).format('DD MMM YYYY, HH:mm')} น.
                    </Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(issue.status) }]}>
                    <Text style={styles.statusText}>{issue.status}</Text>
                </View>
            </View>

            <View style={styles.divider} />

            {/* รายละเอียด: หมวดหมู่ & สถานที่ */}
            <View style={styles.infoRow}>
                <View style={styles.infoItem}>
                    <Ionicons name="grid-outline" size={20} color="#666" />
                    <View style={{marginLeft: 10}}>
                        <Text style={styles.label}>หมวดหมู่</Text>
                        <Text style={styles.value}>{issue.categoryName}</Text>
                    </View>
                </View>
                <View style={styles.infoItem}>
                    <Ionicons name="business-outline" size={20} color="#666" />
                    <View style={{marginLeft: 10}}>
                        <Text style={styles.label}>สถานที่</Text>
                        <Text style={styles.value}>{issue.locationName}</Text>
                    </View>
                </View>
            </View>

            {/* รายละเอียดเพิ่มเติม */}
            <View style={{marginTop: 20}}>
                <Text style={styles.sectionTitle}>รายละเอียดปัญหา</Text>
                <Text style={styles.description}>{issue.description}</Text>
            </View>

            {/* ผู้แจ้ง */}
            <View style={styles.userContainer}>
                <Ionicons name="person-circle-outline" size={40} color="#007AFF" />
                <View style={{marginLeft: 10}}>
                    <Text style={styles.label}>ผู้แจ้ง</Text>
                    <Text style={styles.value}>{issue.userName || 'ไม่ระบุ'}</Text>
                </View>
            </View>

            {/* ✅ 3. ส่วนแผนที่จุดเกิดเหตุ (ถ้ามีพิกัด) */}
            {(issue.latitude && issue.longitude) && (
                <View style={styles.mapSection}>
                    <View style={{flexDirection:'row', alignItems:'center', marginBottom:10}}>
                         <Ionicons name="location" size={24} color={COLORS.red} />
                         <Text style={[styles.sectionTitle, {marginBottom:0, marginLeft:5}]}>จุดเกิดเหตุ</Text>
                    </View>
                    
                    <View style={styles.mapWrapper}>
                        <MapView
                            provider={PROVIDER_GOOGLE}
                            style={styles.map}
                            initialRegion={{
                                latitude: issue.latitude,
                                longitude: issue.longitude,
                                latitudeDelta: 0.005,
                                longitudeDelta: 0.005,
                            }}
                            scrollEnabled={false} // ล็อกไม่ให้เลื่อน (เน้นดู)
                            zoomEnabled={false}
                        >
                            <Marker 
                                coordinate={{ latitude: issue.latitude, longitude: issue.longitude }}
                                title={issue.title}
                            />
                        </MapView>
                    </View>

                    {/* ปุ่มกดนำทาง */}
                    <TouchableOpacity style={styles.navigateBtn} onPress={openExternalMap}>
                        <Ionicons name="navigate-circle" size={24} color="#fff" />
                        <Text style={styles.navigateBtnText}>เปิดแผนที่นำทาง</Text>
                    </TouchableOpacity>
                </View>
            )}

        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  imagePlaceholder: {
    width: '100%', height: '100%', justifyContent:'center', alignItems:'center'
  },
  contentContainer: {
    backgroundColor: '#fff',
    marginTop: -20, // ดึงขึ้นมาทับรูปนิดนึงให้ดูสวย
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    padding: 20,
    minHeight: 500,
    shadowColor: "#000", shadowOffset: { width: 0, height: -2 }, shadowOpacity: 0.1, shadowRadius: 5, elevation: 5
  },
  headerRow: {
      flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start'
  },
  title: {
      fontSize: 20, fontWeight: 'bold', color: '#333', marginBottom: 5
  },
  date: {
      fontSize: 12, color: '#888'
  },
  statusBadge: {
      paddingVertical: 5, paddingHorizontal: 12, borderRadius: 20
  },
  statusText: {
      color: '#fff', fontWeight: 'bold', fontSize: 12
  },
  divider: {
      height: 1, backgroundColor: '#eee', marginVertical: 20
  },
  infoRow: {
      flexDirection: 'row', justifyContent: 'space-between'
  },
  infoItem: {
      flexDirection: 'row', alignItems: 'center', flex: 1
  },
  label: {
      fontSize: 12, color: '#888'
  },
  value: {
      fontSize: 14, color: '#333', fontWeight: '500'
  },
  sectionTitle: {
      fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 10
  },
  description: {
      fontSize: 14, color: '#555', lineHeight: 22
  },
  userContainer: {
      flexDirection: 'row', alignItems: 'center', marginTop: 20, 
      backgroundColor: '#f9f9f9', padding: 10, borderRadius: 10
  },
  
  // Map Styles
  mapSection: {
      marginTop: 25,
      paddingTop: 20,
      borderTopWidth: 1,
      borderTopColor: '#eee'
  },
  mapWrapper: {
      height: 200,
      borderRadius: 15,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: '#ddd',
      marginBottom: 15
  },
  map: {
      width: '100%', height: '100%'
  },
  navigateBtn: {
      backgroundColor: '#4285F4', // Google Blue
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 12,
      borderRadius: 10,
      shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 3, elevation: 3
  },
  navigateBtnText: {
      color: '#fff', fontWeight: 'bold', fontSize: 16, marginLeft: 8
  }
});