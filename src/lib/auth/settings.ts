export const passwordLength = { min: 8, max: 128 } as const;

export const passwordRequirements =
  "Use at least 8 characters, including an uppercase letter, a lowercase letter, a number, and a symbol.";

export function meetsPasswordPolicy(password: string) {
  return password.length >= passwordLength.min &&
    password.length <= passwordLength.max &&
    /\p{Lu}/u.test(password) &&
    /\p{Ll}/u.test(password) &&
    /\p{Nd}/u.test(password) &&
    /[\p{P}\p{S}]/u.test(password);
}

export const resetExpiryMinutes = 30;
