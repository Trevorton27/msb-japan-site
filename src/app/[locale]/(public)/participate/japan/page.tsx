import { japanTeachingsCopy } from "@/content/tpl/participate";
import { tplStaticMetadata } from "@/components/tpl/static-route";
import { tplScheduledPage } from "@/components/tpl/scheduled-route";
import { JAPAN_TEACHINGS_SERIES } from "@/lib/event-series";

export const generateMetadata = tplStaticMetadata(japanTeachingsCopy);
export default tplScheduledPage(
  japanTeachingsCopy,
  JAPAN_TEACHINGS_SERIES.slugJa,
  "japan-teachings"
);
