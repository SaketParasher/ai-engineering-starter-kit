import Groq from "groq-sdk";

export function getErrorMessage(error) {
  if (error instanceof Groq.AuthenticationError) {
    return "Invalid Groq API credentials.";
  } else if (error instanceof Groq.BadRequestError) {
    return "Invalid request. Check your request parameters.";
  } else if (error instanceof Groq.PermissionDeniedError) {
    return "You do not have permission to access this resource.";
  } else if (error instanceof Groq.NotFoundError) {
    return "Requested model or resource was not found.";
  } else if (error instanceof Groq.UnprocessableEntityError) {
    return "The request could not be processed.";
  } else if (error instanceof Groq.RateLimitError) {
    return "Rate limit exceeded. Please try again later.";
  } else if (error instanceof Groq.APIConnectionTimeoutError) {
    return "The request timed out.";
  } else if (error instanceof Groq.APIConnectionError) {
    return "Unable to connect to Groq API.";
  } else if (error instanceof Groq.InternalServerError) {
    return "Groq is experiencing a server error.";
  } else if (error instanceof Groq.APIError) {
    return "Groq API request failed.";
  } else if (
    error instanceof Error &&
    typeof error.message === "string" &&
    error.message.trim()
  ) {
    return error.message;
  } else {
    return "An unexpected error occurred.";
  }
}
