// The backend returns errors in a few shapes:
//   { status: "error", message, errors?: string[] }   (validation and handler)
//   { message }                                       (auth middleware)
//   "Invalid token"                                   (a bare string)
export function parseApiError(error) {
  if (error?.response) {
    const { status, data } = error.response;
    let message = "Something went wrong. Please try again.";
    let details = [];
    if (typeof data === "string" && data.trim()) message = data;
    else if (data?.message) message = data.message;
    if (Array.isArray(data?.errors)) details = data.errors;
    if (status === 403) message = "You don't have permission to do that.";
    if (status >= 500 && message === "Internal server error") {
      message = "The server couldn't complete that request. Please try again.";
    }
    return { status, message, details };
  }
  if (error?.code === "ECONNABORTED") {
    return { status: 0, message: "The server took too long to respond. Check your connection and try again.", details: [] };
  }
  if (error?.request) {
    return { status: 0, message: "Can't reach the server. Check your connection and that the API is running.", details: [] };
  }
  return { status: 0, message: error?.message || "Something went wrong.", details: [] };
}

export const getErrorMessage = (error) => parseApiError(error).message;
