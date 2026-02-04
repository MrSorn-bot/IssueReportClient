import UserModel  from "./userModel";
import { issueCategoryModel } from "./issueCategoryModel";
import { locationModel } from "./locationModel";
import { issueUpdateModel } from "./issueUpdateModel";
import { ratingModel } from "./ratingModel";

export interface issueModel {
  id: number;
  userId: string;
  user?: UserModel; 

  categoryId: number;
  category?: issueCategoryModel; 

  status: string; 

  assignedToId?: string;
  assignedTo?: UserModel; 

  title: string;
  description: string;

  locationId: number;
  location?: locationModel;
  
  // ✅✅ เพิ่ม 2 ตัวนี้ครับ (ใส่ ? เพราะค่าอาจจะเป็น null ได้)
  latitude?: number;
  longitude?: number;

  imagePath?: string;

  createdAt: string;
  updatedAt?: string;

  assignedToDepartment?: string;
  assignedToExpertise?: string;
  
  updates?: issueUpdateModel[];
  ratings?: ratingModel[];
}