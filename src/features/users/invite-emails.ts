// Which email addresses an invitation may be sent to.

// Reads the setting that lists the company email domains, such as
// "primewaycare.com, primeway.co.uk". An empty setting gives an empty list.
export function parseAllowedDomains(setting: string | undefined): string[] {
  if (!setting) {
    return [];
  }

  const domains: string[] = [];
  for (const item of setting.split(",")) {
    let domain = item.trim().toLowerCase();
    if (domain.startsWith("@")) {
      domain = domain.slice(1);
    }
    if (domain !== "") {
      domains.push(domain);
    }
  }
  return domains;
}

// Whether an invitation may be sent to this email. With no domains listed,
// any email is allowed: that is how the rule is switched off while testing.
export function isAllowedInviteEmail(
  email: string,
  allowedDomains: string[],
): boolean {
  if (allowedDomains.length === 0) {
    return true;
  }

  const domain = email.slice(email.lastIndexOf("@") + 1).toLowerCase();
  return allowedDomains.includes(domain);
}
