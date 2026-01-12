import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  // ====================================================
  // 1. ส่วนของ AdminIssueListScreen (หน้าแสดงรายการ)
  // ====================================================
  container: { flex: 1, backgroundColor: '#f2f2f2' },
  filterContainer: { backgroundColor: '#fff', paddingVertical: 10, paddingHorizontal: 5 },
  filterChip: { paddingHorizontal: 15, paddingVertical: 6, borderRadius: 20, backgroundColor: '#eee', marginRight: 8, borderWidth: 1, borderColor: '#ddd' },
  filterChipActive: { backgroundColor: '#007AFF', borderColor: '#007AFF' },
  filterText: { color: '#666', fontSize: 13 },
  filterTextActive: { color: '#fff', fontWeight: 'bold' },

  card: { backgroundColor: '#fff', marginHorizontal: 15, marginTop: 15, padding: 15, borderRadius: 10, elevation: 3 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', flex: 1 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 5 },
  statusText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  subText: { color: '#666', fontSize: 12, marginTop: 4 },
  dateText: { color: '#aaa', fontSize: 11, marginTop: 2 },
  
  assigneeRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10, padding: 8, backgroundColor: '#f9f9f9', borderRadius: 5 },
  assigneeText: { marginLeft: 5, color: '#333', fontSize: 13, fontWeight: '500' },

  manageButton: { marginTop: 12, backgroundColor: '#34495e', padding: 10, borderRadius: 8, alignItems: 'center' },
  manageButtonText: { color: '#fff', fontWeight: 'bold' },

  emptyText: { textAlign: 'center', marginTop: 50, color: '#999' },

  // --- Modal Styles (Admin) ---
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#fff', borderRadius: 15, padding: 20, maxHeight: '80%' },
  modalHeader: { fontSize: 20, fontWeight: 'bold', textAlign: 'center' },
  modalSubHeader: { fontSize: 14, color: '#666', textAlign: 'center', marginBottom: 20 },
  
  sectionLabel: { fontSize: 14, fontWeight: 'bold', marginTop: 15, marginBottom: 8 },
  statusGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  statusOption: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#ddd', backgroundColor: '#fff' },
  statusOptionText: { fontSize: 12, color: '#333' },

  techListContainer: { borderWidth: 1, borderColor: '#eee', borderRadius: 8, maxHeight: 150 },
  techOption: { padding: 12, borderBottomWidth: 1, borderBottomColor: '#eee' },
  techOptionSelected: { backgroundColor: '#007AFF' },
  techText: { fontSize: 14, color: '#333' },
  techTextSelected: { fontSize: 14, color: '#fff', fontWeight: 'bold' },

  modalActions: { flexDirection: 'row', marginTop: 20, justifyContent: 'space-between' },
  modalBtn: { flex: 0.48, padding: 12, borderRadius: 8, alignItems: 'center' },
  cancelBtn: { backgroundColor: '#ccc' },
  saveBtn: { backgroundColor: '#4caf50' },
  btnText: { color: '#fff', fontWeight: 'bold' },

  // ====================================================
  // 2. ส่วนของ IssueCreateScreen (หน้าแจ้งซ่อม) - เพิ่มใหม่
  // ====================================================
  reportContainer: { // Container สำหรับหน้า Form (พื้นขาว)
    flex: 1, 
    backgroundColor: '#fff', 
    padding: 20 
  },
  label: { fontSize: 16, fontWeight: 'bold', marginBottom: 8, color: '#333' },
  required: { color: 'red' },
  
  input: { 
    borderWidth: 1, borderColor: '#ddd', borderRadius: 8, 
    padding: 12, fontSize: 16, marginBottom: 20, backgroundColor: '#f9f9f9' 
  },
  textArea: { height: 120 },
  
  row: { flexDirection: 'row', marginBottom: 20 },
  readOnlyBox: { 
    borderWidth: 1, borderColor: '#eee', borderRadius: 8, 
    padding: 12, backgroundColor: '#eee', alignItems: 'center' 
  },

  imagePickerBtn: { 
    width: '100%', height: 200, 
    borderWidth: 1, borderColor: '#ddd', borderStyle: 'dashed', borderRadius: 10,
    justifyContent: 'center', alignItems: 'center', marginBottom: 10, overflow: 'hidden'
  },
  placeholder: { alignItems: 'center' },
  placeholderText: { color: '#888', marginTop: 5 },
  previewImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  
  removeImageBtn: { alignItems: 'center', marginBottom: 20 },
  removeImageText: { color: 'red', fontSize: 14 },

  submitBtn: { 
    backgroundColor: '#007AFF', padding: 15, borderRadius: 10, 
    alignItems: 'center', marginTop: 10 
  },
  disabledBtn: { backgroundColor: '#a0c4ff' },
  submitBtnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
});

export default styles;