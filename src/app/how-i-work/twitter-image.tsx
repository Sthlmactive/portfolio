import { site } from "@/content/site";
import { ogSize, renderShareImage } from "@/lib/og";

export const alt = site.pages.howIWork.title;
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return renderShareImage(site.pages.howIWork.ogHeadline);
}
