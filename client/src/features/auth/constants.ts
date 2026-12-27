export const AUTH_ROUTES = {
  LOGIN: '/login',
  SIGNUP: '/signup',
  FORGOT: '/forgot-password',
  RESET: '/reset-password',
} as const;

export const AUTH_COPY = {
  login: { title: 'Welcome back', body: 'Sign in to your Evenfact account.' },
  signup: { title: 'Create your account', body: 'Save stories and keep your reading preferences in sync.' },
  forgot: { title: 'Reset your password', body: "Enter your email and we'll send you a reset link." },
  reset: { title: 'Choose a new password', body: 'Use a password you have not used for this account before.' },
  genericError: 'Something went wrong. Please try again.',
  panelTitle: 'Every story, every side, with sources.',
  panelBody: 'Read cited briefs, compare coverage and make forecasts from one clear view.',
} as const;

export const FIELD_REQUIRED = {
  name: 'Name is required.',
  email: 'Email is required.',
  password: 'Password is required.',
  confirmation: 'Confirm your password.',
} as const;

export const PASSWORD_RULES = [
  'At least 10 characters',
  'A letter and a number',
  'Not your email',
  'No more than 72 characters',
] as const;

export const isValidPassword = (password: string, email: string) =>
  password.length >= 10 &&
  password.length <= 72 &&
  /[a-z]/i.test(password) &&
  /\d/.test(password) &&
  !(email && password.toLowerCase().includes(email.toLowerCase()));
