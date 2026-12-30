// the shape of EVERY response we receive from the backend
// <T> is a placeholder: each service says what "data" holds, for example
//   IApiResponse<{ accessToken: string }>  -> data.accessToken is a string
//   IApiResponse                           -> no data (T is undefined), only success + message
//
// in the backend "data" is optional (data?: T), because errors have no data.
// here it is NOT optional: axios throws on errors, so the code after "await" only sees
// successful responses, and we can write result.data without checking it first
export interface IApiResponse<T = undefined> {
  success: boolean;
  message: string;
  data: T;
}
