
import {  departmentModel } from "./departmentModel";

export interface issueCategoryModel {
  id: number;
  categoryName: string;
  departmentId: number;
  department?: departmentModel; // Optional: เผื่อ Backend Include มาให้
}