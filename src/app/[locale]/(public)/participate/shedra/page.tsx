import { shedraCopy } from "@/content/tpl/participate";
import {
  tplStaticMetadata,
  tplStaticPage,
} from "@/components/tpl/static-route";

// Template v1 site/shedra.html, static copy.
export const generateMetadata = tplStaticMetadata(shedraCopy);
export default tplStaticPage(shedraCopy);
