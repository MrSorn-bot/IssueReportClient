export type RootStackParamList = {
  // ❌ อันเก่า: ห้ามส่งค่า
  // MainTabs: undefined; 

  // ✅ อันใหม่: อนุญาตให้ส่ง { screen: "ชื่อหน้า" } ไปได้
  // ใส่ ? เพื่อให้ยังสามารถ navigate("MainTabs") เฉยๆ ได้อยู่
  MainTabs: { screen?: string }; 

  Login: undefined;
  Register: undefined;
  MenuItemDetailScreen: { id: number };
  ShoppingCartScreen: undefined;
};