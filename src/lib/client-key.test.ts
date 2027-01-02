import { describe, expect, it } from "vitest";

import { clientAddress, clientKey } from "./client-key";

describe("clientAddress", () => {
  it("takes the first address of the header", () => {
    expect(clientAddress("203.0.113.7")).toBe("203.0.113.7");
    expect(clientAddress("203.0.113.7, 10.0.0.1")).toBe("203.0.113.7");
  });

  it("groups IPv6 addresses by network, however they are written", () => {
    expect(clientAddress("2001:db8:1:2:aaaa::1")).toBe("2001:db8:1:2");
    expect(clientAddress("2001:0DB8:0001:0002:bbbb:cccc:dddd:eeee")).toBe("2001:db8:1:2");
    expect(clientAddress("2001:db8::1")).toBe("2001:db8:0:0");
    expect(clientAddress("::1")).toBe("0:0:0:0");
  });

  it("puts missing or malformed addresses in one group", () => {
    expect(clientAddress(null)).toBe("unknown");
    expect(clientAddress("")).toBe("unknown");
    expect(clientAddress("not an ip")).toBe("unknown");
  });
});

describe("clientKey", () => {
  it("is stable, depends on the secret and never contains the address", () => {
    const key = clientKey("203.0.113.7", "a".repeat(32));
    expect(key).toMatch(/^[0-9a-f]{32}$/);
    expect(clientKey("203.0.113.7", "a".repeat(32))).toBe(key);
    expect(clientKey("203.0.113.8", "a".repeat(32))).not.toBe(key);
    expect(clientKey("203.0.113.7", "b".repeat(32))).not.toBe(key);
  });
});
