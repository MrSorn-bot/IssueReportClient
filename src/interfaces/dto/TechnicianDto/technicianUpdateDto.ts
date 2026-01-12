
export interface TechnicianUpdateDto {
  userId: string;
  departmentId: number;
  position: string;
  expertise: string;
  hireDate: string;
  shift: string;
  currentStatus: string;
  image?: any;
}