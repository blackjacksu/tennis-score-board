import { redirect } from "next/navigation";
import Header from "@/components/Header";
import PinForm from "@/components/PinForm";
import { isAdmin } from "@/lib/auth";

export default async function AdminLoginPage() {
  if (await isAdmin()) {
    redirect("/admin/matches");
  }
  return (
    <main className="site-frame">
      <Header />
      <PinForm />
    </main>
  );
}
