export type RootStackParamList = {
  // ❌ อันเก่า: ห้ามส่งค่า
  // MainTabs: undefined; 

  // ✅ อันใหม่: อนุญาตให้ส่ง { screen: "ชื่อหน้า" } ไปได้
  // ใส่ ? เพื่อให้ยังสามารถ navigate("MainTabs") เฉยๆ ได้อยู่
  MainTabs: { screen?: string }; 

  Login: undefined;
  Register: undefined;
  MenuItemDetailScreen: { id: number };
  LocationListScreen: undefined; // ✅ ต้องมีหน้านี้ใน List
  DepartmentListScreen: undefined; // ✅ เพิ่ม
  IssueCategoryListScreen: undefined; // ✅ เพิ่ม
  IssueCategoryUpsertScreen: { id?: number }; // ✅ เพิ่ม
  DepartmentUpsertScreen: { id?: number }; // ✅ เพิ่ม
  LocationUpsertScreen: { id?: number }; // ✅ เพิ่ม
  TechnicianListScreen: undefined; // ✅ เพิ่ม
  TechnicianUpsertScreen: { id?: string }; // ✅ เพิ่ม
  AdminIssueListScreen: undefined; // ✅ เพิ่ม
  IssueDetailScreen: { id: number }; // ✅ เพิ่ม
  IssueCreateScreen: undefined; // ✅ เพิ่ม
  UserIssueHomeScreen: undefined; // ✅ เพิ่ม
  IssueHistoryScreen: undefined; // ✅ เพิ่ม
  AdminDashboardScreen: undefined; // ✅ เพิ่ม
  AdminIssueDetailScreen: { id: number }; // ✅ เพิ่ม
MapPickerScreen: {
    initialLat?: number;      // แก้จาก latitude เป็น initialLat
    initialLng?: number;      // แก้จาก longitude เป็น initialLng
    onSelectLocation: (coords: { latitude: number; longitude: number }) => void; // แก้ชื่อให้ตรง
  };
  // ใน RootStackParamList
LocationSelectionMapScreen: {
    onSelect: (locationId: number) => void;
};
EngineerDashboardScreen: undefined; // ✅ เพิ่มบรรทัดนี้
UserListScreen: undefined;
UserCreateUpdateScreen: { userId?: string };
TechnicianDetailScreen: { id: string };
TechnicianIssueDetailScreen: { id: number };
EngineerMyJobsScreen: { filter?: string };
IssueUpdateListScreen: { 
    issueId: number; 
    currentStatus: string; 
  };
  IssueUpdateScreen: { 
    mode?: 'CREATE' | 'EDIT';
    issueId: number; 
    currentStatus?: string;
    updateItem?: any;
  };
  UserIssueListScreen: { 
      title: string;
      filterStatus: string[];
  };
};