import { nyingmaSummerSeminarCopy } from "@/content/tpl/participate";
import {
  tplStaticMetadata,
  tplStaticPage,
} from "@/components/tpl/static-route";

// Template v1 site/nyingma-summer-seminar.html, static copy.
export const generateMetadata = tplStaticMetadata(nyingmaSummerSeminarCopy);
export default tplStaticPage(nyingmaSummerSeminarCopy);
