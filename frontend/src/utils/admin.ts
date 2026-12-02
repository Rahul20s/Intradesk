export const ADMIN_EMAILS = [
  'rahul.sharma@cfmarc.in',
  'akash.yadav@cfmarc.in',
  'binduprasad.j@cfmarc.in',
  'varsha.patil@cfmarc.in',
  'mihir.more@cfmarc.in',
  'nivedita.palav@cfmarc.in',
];

/** Returns true if the signed-in MSAL account is in the admin allowlist. */
export const isAdminUser = (accounts: ReadonlyArray<{ username?: string }>): boolean => {
  const username = accounts[0]?.username?.toLowerCase();
  return Boolean(username && ADMIN_EMAILS.includes(username));
};
