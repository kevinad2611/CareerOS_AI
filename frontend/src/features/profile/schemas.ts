import { z } from "zod";
import { userClassSchema } from "@/features/auth/schemas";

export const PROFICIENCY_OPTIONS = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
  { value: "expert", label: "Expert" },
] as const;

export const skillProficiencySchema = z.enum([
  "beginner",
  "intermediate",
  "advanced",
  "expert",
]);

const optionalUrlSchema = z
  .string()
  .trim()
  .refine(
    (v) => v === "" || v.startsWith("https://") || v.startsWith("http://"),
    "URL phải bắt đầu bằng http:// hoặc https://",
  )
  .nullable()
  .optional()
  .transform((v) => (v && v.trim() ? v.trim() : null));

export const experienceItemSchema = z
  .object({
    id: z.string().optional().nullable(),
    company: z.string().trim().min(1, "Vui lòng nhập tên công ty.").max(150),
    position: z.string().trim().min(1, "Vui lòng nhập chức danh.").max(150),
    start_date: z.string().min(1, "Vui lòng chọn ngày bắt đầu."),
    end_date: z.string().nullable().optional(),
    is_current: z.boolean().default(false),
    description: z.string().max(4000).nullable().optional(),
  })
  .refine(
    (item) =>
      item.is_current || !item.end_date || item.end_date >= item.start_date,
    {
      message: "Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu.",
      path: ["end_date"],
    },
  );

export const educationItemSchema = z
  .object({
    id: z.string().optional().nullable(),
    institution: z.string().trim().min(1, "Vui lòng nhập tên trường.").max(200),
    degree: z.string().trim().min(1, "Vui lòng nhập bằng cấp.").max(120),
    field_of_study: z.string().max(150).nullable().optional(),
    start_year: z.number().int().min(1950).max(2100).nullable().optional(),
    end_year: z.number().int().min(1950).max(2100).nullable().optional(),
  })
  .refine(
    (item) =>
      item.start_year == null ||
      item.end_year == null ||
      item.end_year >= item.start_year,
    {
      message: "Năm tốt nghiệp phải lớn hơn hoặc bằng năm bắt đầu.",
      path: ["end_year"],
    },
  );

export const skillItemSchema = z.object({
  name: z.string().trim().min(1, "Tên kỹ năng không được để trống.").max(100),
  proficiency: skillProficiencySchema,
  years_of_experience: z.coerce.number().min(0).max(50),
  category: z.string().max(64).nullable().optional(),
});

export const certificationItemSchema = z.object({
  id: z.string().optional().nullable(),
  name: z.string().trim().min(1, "Vui lòng nhập tên chứng chỉ.").max(200),
  issuer: z.string().trim().min(1, "Vui lòng nhập đơn vị cấp.").max(150),
  issue_date: z.string().nullable().optional(),
  expiry_date: z.string().nullable().optional(),
  credential_url: optionalUrlSchema,
});

export const profileFormSchema = z.object({
  full_name: z.string().trim().min(2, "Họ tên tối thiểu 2 ký tự.").max(150),
  title: z.string().max(200).nullable().optional(),
  user_class: userClassSchema,
  current_role: z.string().max(120).nullable().optional(),
  target_role: z.string().max(120).nullable().optional(),
  location: z.string().max(120).nullable().optional(),
  bio: z.string().max(3000).nullable().optional(),
  linkedin_url: optionalUrlSchema,
  github_url: optionalUrlSchema,
  industry_group_code: z.string().max(64).nullable().optional(),
  industry_sector_code: z.string().max(64).nullable().optional(),
  specialization_code: z.string().max(64).nullable().optional(),
  experiences: z.array(experienceItemSchema),
  educations: z.array(educationItemSchema),
  skills: z.array(skillItemSchema),
  certifications: z.array(certificationItemSchema),
});

export const profileResponseSchema = profileFormSchema.extend({
  avatar_url: z.string().nullable().optional(),
  completeness_score: z.number().int().min(0).max(100),
});

export type ExperienceItem = z.infer<typeof experienceItemSchema>;
export type EducationItem = z.infer<typeof educationItemSchema>;
export type SkillItem = z.infer<typeof skillItemSchema>;
export type CertificationItem = z.infer<typeof certificationItemSchema>;
export type ProfileFormData = z.infer<typeof profileFormSchema>;
export type ProfileResponse = z.infer<typeof profileResponseSchema>;
