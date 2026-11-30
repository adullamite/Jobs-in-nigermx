import { describe, expect, it } from "vitest";
import { companySchema, jobSchema, seekerProfileSchema, signUpSchema } from "@/lib/validations";

const job = {
  title: "Mathematics Teacher",
  description: "Teach SS1–SS3 mathematics and prepare students for WAEC and NECO exams.",
  category_id: "2",
  job_type: "full_time",
  work_mode: "onsite",
  lga_id: "3",
  apply_method: "on_site",
  intent: "submit",
};

describe("signUpSchema", () => {
  it("accepts a valid seeker", () => {
    const r = signUpSchema.safeParse({ full_name: "Amina Yusuf", email: " Amina@Example.com ", password: "secret123", role: "seeker", consent: "on" });
    expect(r.success).toBe(true);
    expect(r.data?.email).toBe("amina@example.com");
  });
  it("never allows signing up as admin", () => {
    expect(signUpSchema.safeParse({ full_name: "X Y", email: "x@y.ng", password: "secret123", role: "admin", consent: "on" }).success).toBe(false);
  });
  it("requires consent", () => {
    expect(signUpSchema.safeParse({ full_name: "X Y", email: "x@y.ng", password: "secret123", role: "seeker" }).success).toBe(false);
  });
});

describe("seekerProfileSchema", () => {
  it("normalises Nigerian phone numbers and skills", () => {
    const r = seekerProfileSchema.safeParse({ full_name: "Ibrahim Musa", phone: "0803 123 4567", lga_id: "", skills: "Excel, driving, , teaching" });
    expect(r.success).toBe(true);
    expect(r.data?.phone).toBe("08031234567");
    expect(r.data?.lga_id).toBeNull();
    expect(r.data?.skills).toEqual(["Excel", "driving", "teaching"]);
  });
  it("rejects foreign or short numbers", () => {
    expect(seekerProfileSchema.safeParse({ full_name: "A B", phone: "12345" }).success).toBe(false);
  });
});

describe("jobSchema", () => {
  it("accepts a complete job", () => {
    const r = jobSchema.safeParse({ ...job, salary_min: "70000", salary_max: "120000", show_salary: "on" });
    expect(r.success).toBe(true);
    expect(r.data?.salary_min).toBe(70000);
    expect(r.data?.show_salary).toBe(true);
  });
  it("rejects a maximum salary below the minimum", () => {
    const r = jobSchema.safeParse({ ...job, salary_min: "120000", salary_max: "70000" });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].path).toEqual(["salary_max"]);
  });
  it("needs an email when applying by email", () => {
    expect(jobSchema.safeParse({ ...job, apply_method: "email" }).success).toBe(false);
    expect(jobSchema.safeParse({ ...job, apply_method: "email", apply_email: "hr@school.ng" }).success).toBe(true);
  });
  it("rejects a deadline in the past", () => {
    expect(jobSchema.safeParse({ ...job, deadline: "2020-01-01" }).success).toBe(false);
  });
});

describe("companySchema", () => {
  it("requires https on websites", () => {
    expect(companySchema.safeParse({ name: "Bida Academy", lga_id: "3", phone: "", email: "", website: "bida.ng" }).success).toBe(false);
    expect(companySchema.safeParse({ name: "Bida Academy", lga_id: "3", phone: "", email: "", website: "https://bida.ng" }).success).toBe(true);
  });
});
