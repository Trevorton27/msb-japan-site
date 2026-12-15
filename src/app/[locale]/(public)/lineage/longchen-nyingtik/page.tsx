import { longchenNyingtikCopy } from "@/content/tpl/lineage";
import {
  tplStaticMetadata,
  tplStaticPage,
} from "@/components/tpl/static-route";

// Template v1 site/lineage.html (JA) with the approved outline v11 English.
export const generateMetadata = tplStaticMetadata(longchenNyingtikCopy);
export default tplStaticPage(longchenNyingtikCopy);
