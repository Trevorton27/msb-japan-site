import {
  teachingMetadata,
  TeachingReadingPage,
} from "@/components/tpl/teaching-page";

// Template v1 MSBJ Link reading page (site/link-*.html).
type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props) {
  return teachingMetadata(params, "MSBJ_LINK");
}

export default async function MsbjLinkTeachingPage({ params }: Props) {
  return TeachingReadingPage({ params, format: "MSBJ_LINK" });
}
