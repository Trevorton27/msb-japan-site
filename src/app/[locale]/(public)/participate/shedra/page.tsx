import { shedraCopy } from "@/content/tpl/participate";
import { tplStaticMetadata } from "@/components/tpl/static-route";
import { tplScheduledPage } from "@/components/tpl/scheduled-route";
import { SHEDRA_SERIES } from "@/lib/event-series";

export const generateMetadata = tplStaticMetadata(shedraCopy);
export default tplScheduledPage(shedraCopy, SHEDRA_SERIES.slugJa, "shedra");
