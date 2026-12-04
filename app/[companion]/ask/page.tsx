import { redirect } from "next/navigation";
import { href } from "@/components/ui";

/** Only a redirect, so nothing to prerender: it may block on the request. */
export const instant = false;

/** The phone-only view is retired: everyone uses the web workspace (it has the mic too). Old links land there. */
export default async function Page(props: PageProps<"/[companion]/ask">) {
  const { companion } = await props.params;
  const sp = await props.searchParams;
  const as = typeof sp.as === "string" ? sp.as : "influencer";
  redirect(href(`/${companion}`, { as, lang: "en" }));
}
