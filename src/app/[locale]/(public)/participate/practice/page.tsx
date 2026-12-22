import { practiceCopy } from "@/content/tpl/participate";
import { tplStaticMetadata } from "@/components/tpl/static-route";
import { tplScheduledPage } from "@/components/tpl/scheduled-route";
import { MONTHLY_ZAZEN_SERIES } from "@/lib/event-series";

export const generateMetadata = tplStaticMetadata(practiceCopy);
export default tplScheduledPage(
  practiceCopy,
  MONTHLY_ZAZEN_SERIES.slugJa,
  "zazen"
);
