import { redirect } from "next/navigation";

export default function AdminNewExamRedirectPage() {
  redirect("/admin/exams");
}
