import { describe, expect, it } from "vitest";
import { isHttpsUrl } from "./https-url";

describe("isHttpsUrl", () => {
  it("aceita o endereço absoluto com https", () => {
    expect(isHttpsUrl("https://suporte.exemplo.test/Ticket/Edit/456789")).toBe(true);
  });

  it.each([
    ["http", "http://suporte.exemplo.test/Ticket/Edit/456789"],
    ["javascript", "javascript:alert(1)"],
    ["data", "data:text/html,<script>alert(1)</script>"],
    ["relativo", "/Ticket/Edit/456789"],
    ["vazio", ""],
  ])("recusa o endereço %s", (_kind, value) => {
    expect(isHttpsUrl(value)).toBe(false);
  });
});
