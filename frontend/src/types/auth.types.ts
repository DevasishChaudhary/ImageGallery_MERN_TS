// these match backend/src/types/auth.types.ts (same names, so they are easy to compare)

// what we send when a user signs up
export interface ISignupBody {
  name: string;
  email: string;
  password: string;
}

// what we send when a user logs in
export interface ILoginBody {
  email: string;
  password: string;
}

// the logged in user, as the backend sends it from GET /api/auth/me
// careful: here it is "id", but images and comments have "_id" (straight from MongoDB)
export interface IUserInfo {
  id: string;
  name: string;
  email: string;
}
