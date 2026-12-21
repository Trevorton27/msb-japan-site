"use server";

import { db } from "@/lib/db";
import type {
  ContentType,
  ContentStatus,
  TeachingFormat,
} from "@prisma/client";

export async function getPublishedPosts(filters?: {
  type?: ContentType;
  teacherId?: string;
}) {
  const where: Record<string, unknown> = {
    status: "PUBLISHED",
    OR: [{ publishedAt: { lte: new Date() } }, { publishedAt: null }],
  };

  if (filters?.type) where.type = filters.type;
  if (filters?.teacherId) where.teacherId = filters.teacherId;

  return db.contentPost.findMany({
    where,
    include: { teacher: true, author: true },
    orderBy: { publishedAt: "desc" },
  });
}

export async function getPostBySlug(slug: string, locale: "ja" | "en") {
  const where = locale === "en" ? { slugEn: slug } : { slugJa: slug };

  return db.contentPost.findFirst({
    where: {
      ...where,
      status: "PUBLISHED",
      OR: [{ publishedAt: { lte: new Date() } }, { publishedAt: null }],
    },
    include: { teacher: true, author: true },
  });
}

export async function getAllPostsAdmin(filters?: {
  type?: ContentType;
  status?: ContentStatus;
  format?: TeachingFormat;
  search?: string;
}) {
  const where: Record<string, unknown> = {};

  if (filters?.type) where.type = filters.type;
  if (filters?.format === "OTHER") {
    // Rows saved before OTHER existed have no format. AND: search uses OR.
    where.AND = [{ OR: [{ format: "OTHER" }, { format: null }] }];
  } else if (filters?.format) {
    where.format = filters.format;
  }
  if (filters?.status) where.status = filters.status;
  if (filters?.search) {
    where.OR = [
      { titleJa: { contains: filters.search, mode: "insensitive" } },
      { titleEn: { contains: filters.search, mode: "insensitive" } },
    ];
  }

  return db.contentPost.findMany({
    where,
    include: { teacher: true, author: true },
    orderBy: { updatedAt: "desc" },
  });
}

export async function getPostById(id: string) {
  return db.contentPost.findUnique({
    where: { id },
    include: { teacher: true, author: true, relatedTopics: true },
  });
}

export async function getTeachers() {
  return db.teacher.findMany({ orderBy: { sortOrder: "asc" } });
}

/** Public profile lookup. EN accepts the EN or the JA slug; JA only the JA slug. */
export async function getTeacherBySlug(slug: string, locale: "ja" | "en") {
  return db.teacher.findFirst({
    where:
      locale === "en"
        ? { OR: [{ slugEn: slug }, { slugJa: slug }] }
        : { slugJa: slug },
  });
}
