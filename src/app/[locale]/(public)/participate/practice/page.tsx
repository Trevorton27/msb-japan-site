import { practiceCopy } from "@/content/tpl/participate";
import {
  tplStaticMetadata,
  tplStaticPage,
} from "@/components/tpl/static-route";

// Template v1 site/practice.html, static copy.
export const generateMetadata = tplStaticMetadata(practiceCopy);
export default tplStaticPage(practiceCopy);
