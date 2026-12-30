// what the frontend sends when a user signs up
export interface ISignupBody {
  name: string;
  email: string;
  password: string;
}

// what the frontend sends when a user logs in
export interface ILoginBody {
  email: string;
  password: string;
}

// what lives INSIDE the JWT token (access and refresh)
export interface IJwtPayload {
  userId: string;
  email: string;
}

// the user info we send to the frontend (never the password)
export interface IUserInfo {
  id: string;
  name: string;
  email: string;
}

// what the login SERVICE returns to the controller
export interface ILoginResult {
  accessToken: string;
  refreshToken: string;   // the controller puts this in the cookie, NOT in the response body
  user: IUserInfo;
}

// what the refresh SERVICE returns
export interface IRefreshResult {
  accessToken: string;
}