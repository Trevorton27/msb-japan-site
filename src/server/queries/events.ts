"use server";

import { db } from "@/lib/db";
import type { EventMode } from "@prisma/client";
import {
  PROGRAM_EVENT_SERIES,
  newProgramSeriesId,
} from "@/lib/event-series";

export async function getPublishedEvents(filters?: {
  mode?: EventMode;
  beginnerFriendly?: boolean;
  upcoming?: boolean;
  seriesSlug?: string;
}) {
  const where: Record<string, unknown> = {
    status: "PUBLISHED",
    visibility: "PUBLIC",
  };

  if (filters?.mode) {
    where.mode = filters.mode;
  }

  if (filters?.beginnerFriendly) {
    where.beginnerFriendly = true;
  }

  if (filters?.seriesSlug) {
    where.series = { slugJa: filters.seriesSlug };
  }

  if (filters?.upcoming !== false) {
    where.startsAt = { gte: new Date() };
  }

  return db.event.findMany({
    where,
    include: { venue: true, series: true },
    orderBy: { startsAt: "asc" },
  });
}

export async function getEventBySlug(slug: string, locale: "ja" | "en") {
  const where =
    locale === "en" ? { slugEn: slug } : { slugJa: slug };

  return db.event.findFirst({
    where: { ...where, status: "PUBLISHED" },
    include: {
      venue: true,
      series: true,
      registrations: { select: { id: true, status: true } },
    },
  });
}

export async function getEventById(id: string) {
  return db.event.findUnique({
    where: { id },
    include: {
      venue: true,
      series: true,
      registrations: {
        include: { attendees: true },
        orderBy: { createdAt: "desc" },
      },
      memberRegistrations: {
        include: { user: { select: { id: true, name: true, email: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
  });
}

export async function getAllEventsAdmin() {
  return db.event.findMany({
    include: {
      venue: true,
      _count: {
        select: {
          registrations: true,
          memberRegistrations: {
            where: { status: { not: "CANCELLED" } },
          },
        },
      },
    },
    orderBy: { startsAt: "desc" },
  });
}

export async function getEventDetailsById(id: string) {
  return db.event.findUnique({
    where: { id },
    include: {
      venue: true,
      series: true,
      registrations: {
        include: {
          attendees: true,
        },
        orderBy: { createdAt: "desc" },
      },
      memberRegistrations: {
        include: {
          user: { select: { id: true, name: true, email: true } },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });
}

export async function getVenues() {
  return db.venue.findMany({ orderBy: { nameJa: "asc" } });
}

export async function getEventSeriesOptions() {
  const series = await db.eventSeries.findMany({
    select: { id: true, slugJa: true, titleJa: true, titleEn: true },
    orderBy: { titleJa: "asc" },
  });

  const programs = PROGRAM_EVENT_SERIES.map((program) => ({
    ...program,
    id: series.find((item) => item.slugJa === program.slugJa)?.id ??
      newProgramSeriesId(program.slugJa),
  }));
  const others = series.filter(
    (item) => !PROGRAM_EVENT_SERIES.some((program) => program.slugJa === item.slugJa)
  );
  return [...programs, ...others];
}
