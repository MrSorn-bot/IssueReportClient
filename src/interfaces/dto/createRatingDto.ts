// 7. ให้คะแนนความพึงพอใจ
export interface createRatingDto {
  issueId: number;
  userId: string;
  ratingScore: number;
  comment: string;
}