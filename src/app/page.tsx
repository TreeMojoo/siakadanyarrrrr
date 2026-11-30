import { redirect } from "next/navigation";
import { getMe, HOME } from "@/lib/auth";

export default async function Home() {
  const { role } = await getMe();
  redirect(HOME[role]);
}
