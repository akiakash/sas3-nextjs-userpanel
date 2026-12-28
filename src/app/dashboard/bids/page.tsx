import { redirect } from "next/navigation";

/** Old address, kept so that saved links still work. */
export default function Moved() {
  redirect("/dashboard/negotiations?type=auction");
}
