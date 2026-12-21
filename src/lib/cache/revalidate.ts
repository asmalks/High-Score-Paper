import { revalidatePath, revalidateTag } from "next/cache";

export type RevalidationScope =
  | "notifications"
  | "exams"
  | "syllabus"
  | "pyqs"
  | "study_materials"
  | "articles"
  | "current_affairs"
  | "homepage"
  | "navigation"
  | "settings"
  | "ads"
  | "courses"
  | "pages"
  | "calendar"
  | "gk"
  | "interview"
  | "community";

export function revalidateContent(scope: RevalidationScope, specificPath?: string) {
  revalidateTag(scope);
  revalidateTag("sitemap");

  switch (scope) {
    case "notifications":
      revalidatePath("/");
      revalidatePath("/exam-calendar");
      revalidatePath("/notifications");
      revalidatePath("/government-jobs");
      revalidatePath("/government-jobs/central");
      revalidatePath("/government-jobs/states");
      break;
    case "exams":
      revalidatePath("/");
      revalidatePath("/exams");
      break;
    case "gk":
      revalidatePath("/gk", "layout");
      break;
    case "interview":
      revalidatePath("/interview-corner", "layout");
      break;
    case "community":
      revalidatePath("/community");
      revalidatePath("/", "layout");
      break;
    case "calendar":
      revalidatePath("/exam-calendar");
      break;
    case "syllabus":
      revalidatePath("/exams");
      break;
    case "pyqs":
      revalidatePath("/previous-papers");
      break;
    case "study_materials":
      revalidatePath("/");
      revalidatePath("/study-materials");
      break;
    case "articles":
      revalidatePath("/");
      revalidatePath("/articles");
      break;
    case "current_affairs":
      revalidatePath("/");
      revalidatePath("/current-affairs");
      revalidatePath("/current-affairs/daily");
      break;
    case "homepage":
    case "navigation":
    case "settings":
    case "ads":
      revalidatePath("/", "layout");
      break;
    case "courses":
      revalidatePath("/");
      revalidatePath("/courses");
      break;
    case "pages":
      revalidatePath("/", "layout");
      break;
  }

  if (specificPath) {
    revalidatePath(specificPath);
  }
}
