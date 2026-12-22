import { nyingmaSummerSeminarCopy } from "@/content/tpl/participate";
import { tplStaticMetadata } from "@/components/tpl/static-route";
import { tplScheduledPage } from "@/components/tpl/scheduled-route";
import { NYINGMA_SUMMER_SEMINAR_SERIES } from "@/lib/event-series";

export const generateMetadata = tplStaticMetadata(nyingmaSummerSeminarCopy);
export default tplScheduledPage(
  nyingmaSummerSeminarCopy,
  NYINGMA_SUMMER_SEMINAR_SERIES.slugJa,
  "japan-study"
);
