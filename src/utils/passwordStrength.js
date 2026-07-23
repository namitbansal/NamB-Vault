/** Simple strength score 0–4 for UX meter. */

export function scorePassword(password) {
  if (!password) return { score: 0, label: 'Empty' };
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  score = Math.min(4, score);
  const labels = ['Very weak', 'Weak', 'Fair', 'Strong', 'Excellent'];
  return { score, label: labels[score] };
}
