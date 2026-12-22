import { hasPermission, requirePermission } from "@/lib/auth/rbac";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { getPostById, getTeachers } from "@/server/queries/content";
import { getTopics } from "@/server/queries/teachings";
import { notFound } from "next/navigation";
import { ContentForm } from "@/components/admin/content-form";
import { Badge } from "@/components/ui/badge";
import { ContentStatusActions } from "@/components/admin/content-status-actions";
import { DeleteButton } from "@/components/admin/delete-button";
import { deleteContentPost } from "@/server/actions/content";
import { getAdminLocale } from "@/lib/admin-locale";
import { getLabels } from "@/lib/admin-labels";

export default async function EditContentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requirePermission(PERMISSIONS.CONTENT_READ);
  const { id } = await params;
  const [post, teachers, topics, locale, canDelete] = await Promise.all([
    getPostById(id),
    getTeachers(),
    getTopics(),
    getAdminLocale(),
    hasPermission(PERMISSIONS.CONTENT_EDIT),
  ]);
  const l = getLabels(locale);

  if (!post) notFound();

  const initialData = {
    id: post.id,
    slugJa: post.slugJa,
    slugEn: post.slugEn ?? undefined,
    titleJa: post.titleJa,
    titleEn: post.titleEn ?? undefined,
    bodyJa: post.bodyJa ?? undefined,
    bodyEn: post.bodyEn ?? undefined,
    excerptJa: post.excerptJa ?? undefined,
    excerptEn: post.excerptEn ?? undefined,
    type: post.type,
    status: post.status,
    teacherId: post.teacherId ?? undefined,
    imageUrl: post.imageUrl ?? undefined,
    mediaUrl: post.mediaUrl ?? undefined,
    scheduledAt: post.scheduledAt
      ? post.scheduledAt.toISOString().slice(0, 16)
      : undefined,
    format: post.format ?? ("OTHER" as const),
    displayDate: post.displayDate?.toISOString().slice(0, 10) ?? "",
    talkDate: post.talkDate?.toISOString().slice(0, 10) ?? "",
    issueNumber: post.issueNumber?.toString() ?? "",
    talkNumber: post.talkNumber ?? "",
    editorialNote: post.editorialNote ?? "",
    primaryTopicId: post.primaryTopicId ?? "",
    relatedTopicIds: post.relatedTopics.map((r) => r.topicId),
    seriesJa: post.seriesJa ?? "",
    seriesEn: post.seriesEn ?? "",
    seriesPart: post.seriesPart?.toString() ?? "",
  };

  return (
    <div>
      <div className="mb-6 flex items-center gap-4">
        <h1 className="text-2xl font-bold">Edit Content</h1>
        <Badge variant="secondary">{post.status}</Badge>
        {canDelete && (
          <div className="ml-auto">
            <DeleteButton
              action={deleteContentPost.bind(null, post.id)}
              redirectTo="/admin/content"
              title={l.deletePostTitle}
              body={l.deletePostBody}
              labels={l}
            />
          </div>
        )}
      </div>

      <div className="mb-6">
        <ContentStatusActions id={post.id} currentStatus={post.status} />
      </div>

      <ContentForm
        initialData={initialData}
        teachers={teachers}
        topics={topics}
      />
    </div>
  );
}
