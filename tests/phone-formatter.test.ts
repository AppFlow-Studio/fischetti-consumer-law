import { describe, expect, it } from "vitest"
import {
  formatPhone,
  formatPhoneInput,
  formatPhoneToE164,
  validatePhoneNumber,
} from "@/lib/phone-formatter"
import { contactSchema } from "@/components/forms/contact-schema"

describe("validatePhoneNumber", () => {
  it.each([
    "(407) 555-0123",
    "(305) 555-0123",
    "(813) 555-0123",
    "(904) 555-0123",
    "(201) 555-0123",
    "(727) 555-0123",
    "954-555-0123",
    "7865550123",
  ])("accepts area codes with any middle digit: %s", (phone) => {
    expect(validatePhoneNumber(phone)).toBe(true)
  })

  it.each([
    "+1 727 555 0123",
    "+1 (305) 555-0123",
    "1-407-555-0123",
    "14075550123",
  ])("accepts a leading +1 or 1: %s", (phone) => {
    expect(validatePhoneNumber(phone)).toBe(true)
  })

  it.each([
    "(055) 555-0123", // area code starts with 0
    "(155) 555-0123", // area code starts with 1
    "555-0123", // too short
    "24075550123", // 11 digits without a leading 1
    "+1 155 555 0123", // area code starts with 1 after the country code
    "1234567890", // bot pattern
    "5555555555", // bot pattern
    "+1 555 555 5555", // bot pattern behind a country code
    "",
  ])("still rejects %s", (phone) => {
    expect(validatePhoneNumber(phone)).toBe(false)
  })
})

describe("formatting and saving", () => {
  it("formats a +1 number as the 10-digit number", () => {
    expect(formatPhone("+1 727 555 0123").formatted).toBe("(727) 555-0123")
    expect(formatPhone("(305) 555-0123").formatted).toBe("(305) 555-0123")
  })

  it("the input mask drops a leading 1 instead of cutting the last digit", () => {
    expect(formatPhoneInput("+1 727 555 0123")).toBe("(727) 555-0123")
    expect(formatPhoneInput("1")).toBe("")
    expect(formatPhoneInput("4075550123")).toBe("(407) 555-0123")
  })

  it("E.164 for enhanced conversions uses the 10-digit number", () => {
    expect(formatPhoneToE164("+1 727 555 0123")).toBe("+17275550123")
    expect(formatPhoneToE164("(904) 555-0123")).toBe("+19045550123")
    expect(formatPhoneToE164("(155) 555-0123")).toBe("")
  })

  it("the shared contact schema accepts and stores these numbers as 10 digits", () => {
    const base = {
      firstName: "Jane",
      lastName: "Doe",
      email: "jane@example.com",
      zip: "33437",
      caseType: "FCRA — Credit Report Errors",
      description: "A credit bureau continues to report an account that is not mine after I disputed it in writing.",
      urgency: "Moderate - Within a month",
      agreeToTerms: true,
      outsidePracticeAcknowledged: false,
    }
    expect(contactSchema.parse({ ...base, phone: "(407) 555-0123" }).phone).toBe("(407) 555-0123")
    expect(contactSchema.parse({ ...base, phone: "+1 727 555 0123" }).phone).toBe("(727) 555-0123")
  })
})
