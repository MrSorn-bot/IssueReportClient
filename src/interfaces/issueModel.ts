import UserModel  from "./userModel";
import { issueCategoryModel } from "./issueCategoryModel";
import { locationModel } from "./locationModel";
import { issueUpdateModel } from "./issueUpdateModel";
import { ratingModel } from "./ratingModel";
export interface issueModel {
  id: number;
  userId: string;
  user?: UserModel; // ผู้แจ้ง

  categoryId: number;
  category?: issueCategoryModel; // หมวดหมู่

  status: string; // "Pending", "In Progress", "Completed", "Cancelled"

  assignedToId?: string;
  assignedTo?: UserModel; // ช่างที่รับผิดชอบ

  title: string;
  description: string;

  locationId: number;
  location?: locationModel;

  imagePath?: string;

  createdAt: string;
  updatedAt?: string;

  updates?: issueUpdateModel[];
  ratings?: ratingModel[];
}