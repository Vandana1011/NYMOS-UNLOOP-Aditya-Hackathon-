import type {
  LoginFieldErrors,
  PasswordStrengthResult,
  SignupFieldErrors,
} from '@/src/types/auth';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const COMMON_WEAK_PATTERNS = [
  'password',
  '123456',
  '12345678',
  'qwerty',
  'abc123',
  'letmein',
  'welcome',
  'unloop',
];

export const MIN_USERNAME_LENGTH = 3;
export const MAX_USERNAME_LENGTH = 50;
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 128;

export function validateEmail(rawEmail: string): string | undefined {
  const email = rawEmail.trim();
  if (!email) {
    return 'Please enter your email address.';
  }
  if (!EMAIL_PATTERN.test(email)) {
    return 'Please enter a valid email address.';
  }
  return undefined;
}

export function validateUsername(rawUsername: string): string | undefined {
  const username = rawUsername.trim();
  if (!username) {
    return 'Please choose a username.';
  }
  if (username.length < MIN_USERNAME_LENGTH) {
    return `Username must be at least ${MIN_USERNAME_LENGTH} characters.`;
  }
  if (username.length > MAX_USERNAME_LENGTH) {
    return `Username must be ${MAX_USERNAME_LENGTH} characters or fewer.`;
  }
  return undefined;
}

export function validatePasswordRange(password: string, requiredMessage: string): string | undefined {
  if (!password) {
    return requiredMessage;
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`;
  }
  if (password.length > MAX_PASSWORD_LENGTH) {
    return `Password must be ${MAX_PASSWORD_LENGTH} characters or fewer.`;
  }
  return undefined;
}

export function validateLoginPassword(password: string): string | undefined {
  return validatePasswordRange(password, 'Please enter your password.');
}

export function validateSignupPassword(password: string): string | undefined {
  return validatePasswordRange(password, 'Please create a password.');
}

export function validateConfirmPassword(
  password: string,
  confirmPassword: string,
): string | undefined {
  if (!confirmPassword) {
    return 'Please re-enter your password to confirm.';
  }
  if (password !== confirmPassword) {
    return 'Passwords do not match. Please check and try again.';
  }
  return undefined;
}

export function validateTermsAccepted(accepted: boolean): string | undefined {
  if (!accepted) {
    return 'Please agree to the Terms of Use and Privacy Policy to continue.';
  }
  return undefined;
}

export function validateLoginForm(email: string, password: string): LoginFieldErrors {
  const errors: LoginFieldErrors = {};
  const emailError = validateEmail(email);
  const passwordError = validateLoginPassword(password);

  if (emailError) {
    errors.email = emailError;
  }
  if (passwordError) {
    errors.password = passwordError;
  }

  return errors;
}

export function validateSignupForm(values: {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
}): SignupFieldErrors {
  const errors: SignupFieldErrors = {};

  const usernameError = validateUsername(values.username);
  const emailError = validateEmail(values.email);
  const passwordError = validateSignupPassword(values.password);
  const confirmPasswordError = validateConfirmPassword(values.password, values.confirmPassword);
  const termsError = validateTermsAccepted(values.acceptedTerms);

  if (usernameError) {
    errors.username = usernameError;
  }
  if (emailError) {
    errors.email = emailError;
  }
  if (passwordError) {
    errors.password = passwordError;
  }
  if (confirmPasswordError) {
    errors.confirmPassword = confirmPasswordError;
  }
  if (termsError) {
    errors.acceptedTerms = termsError;
  }

  return errors;
}

/**
 * Evaluates password strength primarily by length, unpredictability, and variety.
 * Long passphrases can score Strong without forcing arbitrary special-character rules.
 */
export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  if (!password) {
    return {
      level: 'weak',
      label: 'Weak',
      score: 0,
      feedback: `Use ${MIN_PASSWORD_LENGTH}–${MAX_PASSWORD_LENGTH} characters.`,
    };
  }

  const normalized = password.toLowerCase();
  const hasRepeatedRun = /(.)\1{2,}/.test(password);
  const hasCommonPattern = COMMON_WEAK_PATTERNS.some((pattern) => normalized.includes(pattern));

  let score = 0;

  if (password.length >= 16) {
    score += 55;
  } else if (password.length >= 12) {
    score += 42;
  } else if (password.length >= 10) {
    score += 30;
  } else if (password.length >= MIN_PASSWORD_LENGTH) {
    score += 20;
  } else {
    score += 8;
  }

  const categories = [
    /[a-z]/.test(password),
    /[A-Z]/.test(password),
    /\d/.test(password),
    /[^a-zA-Z0-9\s]/.test(password),
    /\s/.test(password.trim()),
  ].filter(Boolean).length;

  score += Math.min(35, categories * 10);

  const uniqueChars = new Set(password).size;
  if (uniqueChars >= Math.min(10, Math.ceil(password.length * 0.6))) {
    score += 12;
  }

  if (hasRepeatedRun) {
    score -= 18;
  }
  if (hasCommonPattern) {
    score -= 28;
  }

  const clamped = Math.max(5, Math.min(100, score));

  if (password.length < MIN_PASSWORD_LENGTH || clamped < 45) {
    return {
      level: 'weak',
      label: 'Weak',
      score: Math.min(clamped, 33),
      feedback: hasCommonPattern
        ? 'Avoid common or easily guessed words.'
        : 'Add more length or mix less predictable words.',
    };
  }

  if (clamped < 74) {
    return {
      level: 'moderate',
      label: 'Moderate',
      score: clamped,
      feedback: 'Good start — adding length makes it stronger.',
    };
  }

  return {
    level: 'strong',
    label: 'Strong',
    score: clamped,
    feedback: 'Resilient length and unpredictability.',
  };
}
