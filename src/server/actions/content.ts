"use server";

import { db } from "@/lib/db";
import { requirePermission, getCurrentUser } from "@/lib/auth/rbac";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { CONTENT_FORMATS } from "@/lib/content-format";
import { z } from "zod";
import { revalidatePath } from "next/cache";

const contentPostSchema = z.object({
  slugJa: z.string().min(1).max(200),
  slugEn: z.string().max(200).optional(),
  titleJa: z.string().min(1).max(200),
  titleEn: z.string().max(200).optional(),
  bodyJa: z.string().optional(),
  bodyEn: z.string().optional(),
  excerptJa: z.string().max(500).optional(),
  excerptEn: z.string().max(500).optional(),
  type: z.enum(["BLOG", "TEACHING", "ARTICLE", "AUDIO", "VIDEO"]),
  status: z.enum([
    "DRAFT",
    "REVIEW",
    "APPROVED",
    "SCHEDULED",
    "PUBLISHED",
    "ARCHIVED",
  ]),
  teacherId: z.string().optional(),
  imageUrl: z.string().url().optional().or(z.literal("")),
  mediaUrl: z.string().url().optional().or(z.literal("")),
  scheduledAt: z.string().optional(),
  // Every post needs a format; OTHER covers posts outside the archives.
  format: z.enum(CONTENT_FORMATS),
  // Template v1 teaching fields (all optional; "" clears a value).
  displayDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .or(z.literal("")),
  talkDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .or(z.literal("")),
  issueNumber: z
    .string()
    .regex(/^\d{0,6}$/)
    .optional(),
  talkNumber: z.string().max(100).optional(),
  editorialNote: z.string().max(2000).optional(),
  primaryTopicId: z.string().optional(),
  relatedTopicIds: z.array(z.string()).max(20).optional(),
  seriesJa: z.string().max(200).optional(),
  seriesEn: z.string().max(200).optional(),
  seriesPart: z
    .string()
    .regex(/^\d{0,4}$/)
    .optional(),
});

/** Maps the optional teaching fields to columns; empty input clears them. */
function teachingColumns(p: z.infer<typeof contentPostSchema>) {
  const date = (v?: string) => (v ? new Date(`${v}T00:00:00Z`) : null);
  const int = (v?: string) => (v ? Number(v) : null);
  return {
    displayDate: date(p.displayDate),
    talkDate: date(p.talkDate),
    issueNumber: int(p.issueNumber),
    talkNumber: p.talkNumber || null,
    editorialNote: p.editorialNote || null,
    primaryTopicId: p.primaryTopicId || null,
    seriesJa: p.seriesJa || null,
    seriesEn: p.seriesEn || null,
    seriesPart: int(p.seriesPart),
  };
}

const TEACHING_KEYS = [
  "displayDate",
  "talkDate",
  "issueNumber",
  "talkNumber",
  "editorialNote",
  "primaryTopicId",
  "relatedTopicIds",
  "seriesJa",
  "seriesEn",
  "seriesPart",
] as const;

function baseColumns(p: z.infer<typeof contentPostSchema>) {
  const rest: Record<string, unknown> = { ...p };
  for (const k of TEACHING_KEYS) delete rest[k];
  return rest as Omit<
    z.infer<typeof contentPostSchema>,
    (typeof TEACHING_KEYS)[number]
  >;
}

// Route patterns, not URLs: with "layout", revalidatePath matches the file
// structure, so "/ja/blog" would match nothing. One pattern covers both
// locales and every page beneath (lists and article pages).
const PUBLIC_CONTENT_ROUTES = [
  "/[locale]/(public)/blog",
  "/[locale]/(public)/news",
  "/[locale]/(public)/teachings",
] as const;

function revalidatePublic() {
  revalidatePath("/[locale]/(public)", "page");
  for (const route of PUBLIC_CONTENT_ROUTES) revalidatePath(route, "layout");
}

export type ContentPostFormValues = z.infer<typeof contentPostSchema>;

export async function createContentPost(data: ContentPostFormValues) {
  await requirePermission(PERMISSIONS.CONTENT_CREATE);
  const user = await getCurrentUser();

  const parsed = contentPostSchema.parse(data);

  const related = (parsed.relatedTopicIds ?? []).filter(
    (t) => t && t !== parsed.primaryTopicId
  );
  const post = await db.contentPost.create({
    data: {
      ...baseColumns(parsed),
      ...teachingColumns(parsed),
      relatedTopics: { create: related.map((topicId) => ({ topicId })) },
      authorId: user?.id,
      imageUrl: parsed.imageUrl || null,
      mediaUrl: parsed.mediaUrl || null,
      teacherId: parsed.teacherId || null,
      scheduledAt: parsed.scheduledAt ? new Date(parsed.scheduledAt) : null,
      publishedAt: parsed.status === "PUBLISHED" ? new Date() : null,
    },
  });

  revalidatePath("/admin/content");
  revalidatePublic();
  return { success: true, id: post.id };
}

export async function updateContentPost(
  id: string,
  data: ContentPostFormValues
) {
  await requirePermission(PERMISSIONS.CONTENT_EDIT);

  const parsed = contentPostSchema.parse(data);
  const existing = await db.contentPost.findUnique({ where: { id } });

  const publishedAt =
    parsed.status === "PUBLISHED" && existing?.status !== "PUBLISHED"
      ? new Date()
      : existing?.publishedAt;

  const related = (parsed.relatedTopicIds ?? []).filter(
    (t) => t && t !== parsed.primaryTopicId
  );
  await db.contentPost.update({
    where: { id },
    data: {
      ...baseColumns(parsed),
      ...teachingColumns(parsed),
      // The form always sends the full related-topic selection.
      ...(parsed.relatedTopicIds
        ? {
            relatedTopics: {
              deleteMany: {},
              create: related.map((topicId) => ({ topicId })),
            },
          }
        : {}),
      imageUrl: parsed.imageUrl || null,
      mediaUrl: parsed.mediaUrl || null,
      teacherId: parsed.teacherId || null,
      scheduledAt: parsed.scheduledAt ? new Date(parsed.scheduledAt) : null,
      publishedAt,
    },
  });

  revalidatePath("/admin/content");
  revalidatePublic();
  return { success: true };
}

export async function deleteContentPost(id: string) {
  await requirePermission(PERMISSIONS.CONTENT_EDIT);
  await db.contentPost.delete({ where: { id } });
  revalidatePath("/admin/content");
  revalidatePublic();
  return { success: true };
}

export async function updatePostStatus(
  id: string,
  status:
    "DRAFT" | "REVIEW" | "APPROVED" | "SCHEDULED" | "PUBLISHED" | "ARCHIVED"
) {
  const requiredPerm =
    status === "PUBLISHED"
      ? PERMISSIONS.CONTENT_PUBLISH
      : status === "APPROVED"
        ? PERMISSIONS.CONTENT_REVIEW
        : PERMISSIONS.CONTENT_EDIT;

  await requirePermission(requiredPerm);

  const data: Record<string, unknown> = { status };
  if (status === "PUBLISHED") data.publishedAt = new Date();

  await db.contentPost.update({ where: { id }, data });

  // Publishing, archiving or unpublishing changes what /blog and /teachings
  // list, and those pages are prerendered.
  revalidatePath("/admin/content");
  revalidatePublic();
  return { success: true };
}
