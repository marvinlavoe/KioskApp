export function toUserFriendlyError(error: string): string {
  const lower = error.toLowerCase();

  if (
    lower.includes('api key') ||
    lower.includes('inactive device') ||
    lower.includes('unauthorized') ||
    lower.includes('401') ||
    lower.includes('403')
  ) {
    return "We couldn't load returning visitor records. You can still sign in manually.";
  }

  if (lower.includes('network') || lower.includes('fetch') || lower.includes('failed to fetch')) {
    return "We couldn't reach the server right now. You can still sign in manually.";
  }

  if (lower.includes('already checked in')) {
    return 'You are already signed in. Please see reception if you need help.';
  }

  if (lower.includes('phone')) {
    return 'Please enter a valid phone number.';
  }

  if (lower.includes('http') || lower.includes('unknown error')) {
    return 'Something went wrong. Please try again or ask reception for help.';
  }

  return error;
}
