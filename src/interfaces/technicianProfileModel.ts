import  userModel  from "./userModel";
import { departmentModel } from "./departmentModel";
export interface technicianProfileModel {
  userId: string;
  user?: userModel;
  departmentId?: number;
  department?: departmentModel;
  position: string;
  expertise: string;
  hireDate: string; // JSON Date string
  shift: string;
  imagePath?: string;
  currentStatus: string; // "OffDuty", "OnDuty", "Busy"
}