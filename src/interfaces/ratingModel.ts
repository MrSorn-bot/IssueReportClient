import  UserModel  from "./userModel";

export interface ratingModel {
  id: number;
  issueId: number;
  userId: string;
  user?: UserModel;
  ratingScore: number;
  comment: string;
  ratedAt: string;
}