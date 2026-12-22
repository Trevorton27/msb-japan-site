"use server";

import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth/rbac";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import {
  PROGRAM_EVENT_SERIES,
  newProgramSeriesId,
} from "@/lib/event-series";
import {
  syncEventToAllRelevantUsers,
  deleteEventFromAllRelevantUsers,
} from "@/server/google-calendar/syncService";

const eventSchema = z.object({
  slugJa: z.string().min(1).max(200),
  slugEn: z.string().max(200).optional(),
  titleJa: z.string().min(1).max(200),
  titleEn: z.string().max(200).optional(),
  descriptionJa: z.string().optional(),
  descriptionEn: z.string().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "CANCELLED", "COMPLETED"]),
  mode: z.enum(["IN_PERSON", "ONLINE", "HYBRID"]),
  priceType: z.enum(["FREE", "FIXED", "DONATION", "SLIDING_SCALE"]),
  priceAmount: z.number().int().nonnegative().optional(),
  capacity: z.number().int().positive().optional(),
  beginnerFriendly: z.boolean().default(false),
  startsAt: z.string().min(1),
  endsAt: z.string().min(1),
  registrationOpensAt: z.string().optional(),
  registrationClosesAt: z.string().optional(),
  venueId: z.string().optional(),
  onlineUrl: z.string().url().optional().or(z.literal("")),
  imageUrl: z.string().url().optional().or(z.literal("")),
  seriesId: z.string().optional(),
  recurrenceRule: z.string().optional(),
  visibility: z.enum(["PUBLIC", "PRIVATE"]).default("PUBLIC"),
});

export type EventFormValues = z.infer<typeof eventSchema>;

async function resolveSeriesId(seriesId?: string) {
  const program = PROGRAM_EVENT_SERIES.find(
    (item) => newProgramSeriesId(item.slugJa) === seriesId
  );
  if (!program) return seriesId || null;

  const series = await db.eventSeries.upsert({
    where: { slugJa: program.slugJa },
    create: program,
    update: {},
    select: { id: true },
  });
  return series.id;
}

export async function createEvent(data: EventFormValues) {
  await requirePermission(PERMISSIONS.EVENTS_MANAGE);

  const parsed = eventSchema.parse(data);

  const event = await db.event.create({
    data: {
      ...parsed,
      startsAt: new Date(parsed.startsAt),
      endsAt: new Date(parsed.endsAt),
      registrationOpensAt: parsed.registrationOpensAt
        ? new Date(parsed.registrationOpensAt)
        : null,
      registrationClosesAt: parsed.registrationClosesAt
        ? new Date(parsed.registrationClosesAt)
        : null,
      onlineUrl: parsed.onlineUrl || null,
      imageUrl: parsed.imageUrl || null,
      seriesId: await resolveSeriesId(parsed.seriesId),
      venueId: parsed.venueId || null,
      recurrenceRule: parsed.recurrenceRule || null,
    },
    include: { venue: true },
  });

  if (event.status === "PUBLISHED") {
    syncEventToAllRelevantUsers(event).catch(console.error);
  }

  revalidatePath("/admin/events");
  revalidatePublicEvents();
  return { success: true, id: event.id };
}

export async function updateEvent(id: string, data: EventFormValues) {
  await requirePermission(PERMISSIONS.EVENTS_MANAGE);

  const parsed = eventSchema.parse(data);

  const updatedEvent = await db.event.update({
    where: { id },
    data: {
      ...parsed,
      startsAt: new Date(parsed.startsAt),
      endsAt: new Date(parsed.endsAt),
      registrationOpensAt: parsed.registrationOpensAt
        ? new Date(parsed.registrationOpensAt)
        : null,
      registrationClosesAt: parsed.registrationClosesAt
        ? new Date(parsed.registrationClosesAt)
        : null,
      onlineUrl: parsed.onlineUrl || null,
      imageUrl: parsed.imageUrl || null,
      seriesId: await resolveSeriesId(parsed.seriesId),
      venueId: parsed.venueId || null,
      recurrenceRule: parsed.recurrenceRule || null,
    },
    include: { venue: true },
  });

  if (updatedEvent.status === "PUBLISHED") {
    syncEventToAllRelevantUsers(updatedEvent).catch(console.error);
  } else {
    deleteEventFromAllRelevantUsers(updatedEvent).catch(console.error);
  }

  revalidatePath("/admin/events");
  revalidatePublicEvents();
  return { success: true };
}

export async function deleteEvent(id: string) {
  await requirePermission(PERMISSIONS.EVENTS_MANAGE);

  const event = await db.event.findUnique({
    where: { id },
    include: { venue: true },
  });

  if (event) {
    deleteEventFromAllRelevantUsers(event).catch(console.error);
  }

  await db.event.delete({ where: { id } });

  revalidatePath("/admin/events");
  revalidatePublicEvents();
  return { success: true };
}

/** Refresh the event lists, detail pages, and each program schedule. */
function revalidatePublicEvents() {
  for (const route of [
    "/[locale]/(public)/events",
    "/[locale]/(public)/events/[slug]",
    "/[locale]/(public)/participate",
    "/[locale]/(public)/participate/practice",
    "/[locale]/(public)/participate/japan",
    "/[locale]/(public)/participate/shedra",
    "/[locale]/(public)/participate/nyingma-summer-seminar",
  ]) {
    revalidatePath(route, "page");
  }
}
