// Security Rule Test Matrix Verification Spec for MeritPath PK
// Covers the 12 adversarial "Dirty Dozen" payloads documented in security_spec.md.
export const dirtyDozenSecurityMatrix = [
  { id: 1, name: 'Unverified Email Spoof', target: 'users/uidA', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'UID Hijack', target: 'users/uidB', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Self-Granted Arbitrary Points', target: 'users/uidA', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Point Sum Desync', target: 'users/uidA', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Ad Reward Inflation', target: 'users/uidA', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Set Lock Bypass', target: 'users/uidA', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Shadow Field Injection', target: 'users/uidA', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Forged Timestamp', target: 'users/uidA', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'PII Cross-User Read', target: 'users/uidB', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'ID Poisoning', target: 'users/uidA/bookmarks/bad*id', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Malformed Array Injection', target: 'users/uidA/bookmarks/q1', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Set Progress Tampering', target: 'users/uidA/setProgress/set_2', expected: 'PERMISSION_DENIED' },
  { id: 13, name: 'Unauthorized Study Video Injection', target: 'studyVideos/vid_1', expected: 'PERMISSION_DENIED' },
  { id: 14, name: 'Unauthorized Author Profile Tampering', target: 'siteSettings/author', expected: 'PERMISSION_DENIED' },
];


