// the person who wrote the comment
export interface ICommentAuthor {
  _id: string;
  name: string;
}

// one comment, the backend sends this same shape for "list comments" and "add comment"
// ids and dates are strings here, because JSON has no ObjectId or Date type
export interface IComment {
  _id: string;
  text: string;
  imageId: string;                  // which image it belongs to
  userId: ICommentAuthor | null;    // who wrote it, null if the account no longer exists
  createdAt: string;
  updatedAt: string;
}
