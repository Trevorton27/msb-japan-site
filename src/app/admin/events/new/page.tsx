import { requirePermission } from "@/lib/auth/rbac";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { getEventSeriesOptions } from "@/server/queries/events";
import { EventForm } from "@/components/admin/event-form";

export default async function NewEventPage() {
  await requirePermission(PERMISSIONS.EVENTS_MANAGE);

  const seriesOptions = await getEventSeriesOptions();

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">New Event</h1>
      <EventForm seriesOptions={seriesOptions} />
    </div>
  );
}
