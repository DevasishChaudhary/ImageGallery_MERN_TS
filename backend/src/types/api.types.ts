// the shape of EVERY response the backend sends
// <T> is a placeholder: each endpoint decides what "data" holds
export interface IApiResponse<T = undefined> {
  success: boolean;
  message: string;
  data?: T;               // optional: error responses have no data
}

// a normal Error that may also carry an HTTP status code
export interface IHttpError extends Error {
  status?: number;
}