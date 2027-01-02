/**
 * Identifies who is trying to log in, to limit wrong passwords. The IP address is never stored:
 * only a keyed hash of it, which can't be turned back into an address without `SESSION_SECRET`.
 * Pure functions, unit-tested; `src/app/admin/actions.ts` wires them to the request.
 */
import { createHmac } from "node:crypto";
import { isIP } from "node:net";

/** The first 64 bits of an IPv6 address: one connection can use any address inside them. */
function ipv6Network(ip: string): string {
  const [head, tail] = ip.toLowerCase().split("%")[0].split("::");
  const groups = head ? head.split(":") : [];
  if (tail !== undefined) {
    const last = tail ? tail.split(":") : [];
    while (groups.length + last.length < 8) groups.push("0");
    groups.push(...last);
  }
  return groups
    .slice(0, 4)
    .map((group) => group.replace(/^0+(?=.)/, ""))
    .join(":");
}

/** The address from `x-forwarded-for`, which Vercel overwrites, so clients can't forge it. */
export function clientAddress(forwardedFor: string | null): string {
  const ip = forwardedFor?.split(",")[0].trim() ?? "";
  const version = isIP(ip);
  if (version === 4) return ip;
  if (version === 6) return ipv6Network(ip);
  return "unknown";
}

export function clientKey(address: string, secret: string): string {
  return createHmac("sha256", secret).update(`login:${address}`, "utf8").digest("hex").slice(0, 32);
}
