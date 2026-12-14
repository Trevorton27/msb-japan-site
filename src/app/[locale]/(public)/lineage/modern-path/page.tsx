import { modernPathCopy } from "@/content/tpl/modern-path";
import {
  tplStaticMetadata,
  tplStaticPage,
} from "@/components/tpl/static-route";

// Template v1 site/modern-path.html, static copy.
export const generateMetadata = tplStaticMetadata(modernPathCopy);
export default tplStaticPage(modernPathCopy);
