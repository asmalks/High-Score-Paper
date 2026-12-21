import { getPreviewDb } from "@/lib/preview/local-store";
import { getLiveStatus, todayInIndia, daysUntil } from "@/lib/notifications/status";
import type { NotificationFilterParams } from "@/lib/data/public-queries";
import type {
  PublicNotificationRow,
  PublicFaqRow,
} from "@/lib/types/public";

export function queryPreviewNotifications(filters: NotificationFilterParams = {}) {
  const db = getPreviewDb();
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.min(30, Math.max(1, filters.pageSize ?? 12));

  let list = db.notifications.filter(
    (n) => n.publication_status === "published" && !n.archived_at
  );

  if (filters.jurisdiction) {
    list = list.filter((n) => n.jurisdiction_level === filters.jurisdiction);
  }
  const today = todayInIndia();
  const live = (n: Record<string, unknown>) =>
    getLiveStatus(
      {
        lifecycle_status: n.lifecycle_status as string | null,
        application_opening_date: n.application_opening_date as string | null,
        application_closing_date: n.application_closing_date as string | null,
        exam_date: n.exam_date as string | null,
      },
      today
    );
  if (filters.lifecycleStatus === "application_closed") {
    list = list.filter((n) => live(n) === "application_closed" || live(n) === "exam_scheduled");
  } else if (filters.lifecycleStatus) {
    list = list.filter((n) => live(n) === filters.lifecycleStatus);
  }
  if (filters.closingWithinDays) {
    list = list.filter((n) => {
      const d = daysUntil(n.application_closing_date as string | null, today);
      return live(n) === "application_open" && d !== null && d >= 0 && d <= (filters.closingWithinDays ?? 0);
    });
  }
  if (filters.q?.trim()) {
    const q = filters.q.trim().toLowerCase();
    list = list.filter(
      (n) =>
        String(n.title ?? "").toLowerCase().includes(q) ||
        String(n.short_description ?? "").toLowerCase().includes(q) ||
        String(n.post_name ?? "").toLowerCase().includes(q) ||
        String(n.source_organisation_name ?? "").toLowerCase().includes(q)
    );
  }
  if (filters.stateSlug) {
    const st = db.states.find((s) => s.slug === filters.stateSlug);
    list = st ? list.filter((n) => n.state_id === st.id) : [];
  }
  if (filters.utSlug) {
    const ut = db.union_territories.find((u) => u.slug === filters.utSlug);
    list = ut ? list.filter((n) => n.ut_id === ut.id) : [];
  }
  if (filters.categorySlug) {
    const cat = db.job_categories.find((c) => c.slug === filters.categorySlug);
    list = cat ? list.filter((n) => n.job_category_id === cat.id) : [];
  }
  if (filters.qualificationSlug) {
    const qual = db.qualifications.find((q) => q.slug === filters.qualificationSlug);
    if (!qual) {
      list = [];
    } else {
      const ids = new Set(
        db.notification_qualifications
          .filter((nq) => nq.qualification_id === qual.id)
          .map((nq) => nq.notification_id)
      );
      list = list.filter((n) => ids.has(n.id));
    }
  }

  const enriched: Array<Record<string, unknown>> = list.map((n) => ({
    ...n,
    organisations: db.organisations.find((o) => o.id === n.organisation_id) ?? null,
    recruitment_boards: db.recruitment_boards.find((b) => b.id === n.recruitment_board_id) ?? null,
    states: db.states.find((s) => s.id === n.state_id) ?? null,
    union_territories: db.union_territories.find((u) => u.id === n.ut_id) ?? null,
    job_categories: db.job_categories.find((c) => c.id === n.job_category_id) ?? null,
    employment_types: db.employment_types.find((e) => e.id === n.employment_type_id) ?? null,
  }));

  if (filters.sort === "closing") {
    enriched.sort((a, b) =>
      String(a.application_closing_date ?? "9999").localeCompare(String(b.application_closing_date ?? "9999"))
    );
  } else if (filters.sort === "updated") {
    enriched.sort((a, b) => String(b.updated_at ?? "").localeCompare(String(a.updated_at ?? "")));
  } else {
    enriched.sort(
      (a, b) =>
        Number(Boolean(b.is_featured)) - Number(Boolean(a.is_featured)) ||
        String(b.published_at ?? "").localeCompare(String(a.published_at ?? ""))
    );
  }

  const start = (page - 1) * pageSize;
  return {
    items: enriched.slice(start, start + pageSize) as unknown as PublicNotificationRow[],
    total: enriched.length,
    page,
    pageSize,
  };
}

export function queryPreviewNotificationBySlug(slug: string) {
  const db = getPreviewDb();
  const n = db.notifications.find(
    (item) => item.slug === slug && item.publication_status === "published" && !item.archived_at
  );
  if (!n) return null;

  const notification = {
    ...n,
    organisations: db.organisations.find((o) => o.id === n.organisation_id) ?? null,
    recruitment_boards: db.recruitment_boards.find((b) => b.id === n.recruitment_board_id) ?? null,
    departments: db.departments.find((d) => d.id === n.department_id) ?? null,
    states: db.states.find((s) => s.id === n.state_id) ?? null,
    union_territories: db.union_territories.find((u) => u.id === n.ut_id) ?? null,
    job_categories: db.job_categories.find((c) => c.id === n.job_category_id) ?? null,
    employment_types: db.employment_types.find((e) => e.id === n.employment_type_id) ?? null,
  };

  return {
    notification,
    vacancies: db.notification_vacancies.filter((v) => v.notification_id === n.id),
    dates: db.notification_dates.filter((d) => d.notification_id === n.id),
    eligibility: db.notification_eligibility.filter((e) => e.notification_id === n.id),
    fees: db.notification_fees.filter((f) => f.notification_id === n.id),
    documents: db.notification_documents.filter((d) => d.notification_id === n.id),
    updates: db.notification_updates.filter((u) => u.notification_id === n.id),
    linkedExams: db.exam_notifications
      .filter((en) => en.notification_id === n.id)
      .map((en) => ({
        cycle_year: en.cycle_year as number | null,
        exams: (db.exams.find((ex) => ex.id === en.exam_id) ?? null) as { id: string; title: string; slug: string; short_name: string | null } | null,
      })),
    faqs: db.faqs.filter((f) => f.entity_type === "notification" && f.entity_id === n.id && f.is_published),
  };
}

export function queryPreviewExamBySlug(slug: string) {
  const db = getPreviewDb();
  const ex = db.exams.find((e) => e.slug === slug && e.publication_status === "published" && !e.archived_at);
  if (!ex) return null;

  const exam = {
    ...ex,
    exam_categories: db.exam_categories.find((c) => c.id === ex.exam_category_id) ?? null,
    organisations: db.organisations.find((o) => o.id === ex.organisation_id) ?? null,
    recruitment_boards: db.recruitment_boards.find((b) => b.id === ex.recruitment_board_id) ?? null,
    states: db.states.find((s) => s.id === ex.state_id) ?? null,
  };

  const syllabuses = db.syllabuses
    .filter((s) => s.exam_id === ex.id && s.publication_status === "published")
    .map((s) => ({
      ...s,
      syllabus_subjects: db.syllabus_subjects.filter((sub) => sub.syllabus_id === s.id),
    }));

  const linkedNotifications = db.exam_notifications
    .filter((en) => en.exam_id === ex.id)
    .map((en) => ({
      cycle_year: en.cycle_year,
      notifications: db.notifications.find((n) => n.id === en.notification_id && n.publication_status === "published") ?? null,
    }))
    .filter((ln) => Boolean(ln.notifications));

  return {
    exam: exam as unknown as Record<string, unknown> & {
      id: string;
      title: string;
      slug: string;
      short_name?: string | null;
      qualification_summary?: string | null;
      age_criteria_summary?: string | null;
      official_website?: string | null;
      introduction_html?: string;
      overview_html?: string;
      selection_procedure_html?: string;
      preparation_strategy_html?: string;
      recommended_books_html?: string;
      seo_title?: string | null;
      meta_description?: string | null;
      canonical_url?: string | null;
      robots_directive?: string | null;
      exam_categories?: { name?: string | null } | null;
      organisations?: { name?: string | null } | null;
    },
    stages: db.exam_stages.filter((s) => s.exam_id === ex.id) as Array<{ id: string; stage_order: number; name: string; description?: string | null }>,
    eligibility: db.exam_eligibility.filter((e) => e.exam_id === ex.id) as Array<{ id: string; criterion_title: string; simplified_explanation: string }>,
    patterns: db.exam_patterns.filter((p) => p.exam_id === ex.id) as Array<{ id: string; paper_name: string; subjects_summary?: string | null; total_questions?: number | null; total_marks?: number | null; duration_minutes?: number | null }>,
    syllabuses: syllabuses as Array<{ id: string; syllabus_subjects?: Array<{ id: string; title: string; slug: string; description?: string | null }> }>,
    pyqs: db.question_papers.filter((q) => q.exam_id === ex.id && q.publication_status === "published") as Array<{ id: string; title: string; exam_year: number }>,
    materials: db.study_materials.filter((m) => m.exam_id === ex.id && m.publication_status === "published") as Array<{ id: string; title: string; slug: string }>,
    linkedNotifications: linkedNotifications as Array<{ cycle_year?: number | null; notifications?: { id: string; title: string; slug: string; lifecycle_status: string; application_closing_date?: string | null } | null }>,
    faqs: db.faqs.filter((f) => f.entity_type === "exam" && f.entity_id === ex.id && f.is_published) as unknown as PublicFaqRow[],
  };
}

export function queryPreviewGlobalSearch(queryText: string) {
  const q = queryText.trim().toLowerCase();
  if (q.length < 2) return [];
  const db = getPreviewDb();
  const out: Array<{ result_group: string; id: string; title: string; slug: string; url_path: string; subtitle: string | null; rank: number }> = [];

  db.notifications
    .filter((n) => n.publication_status === "published" && (String(n.title).toLowerCase().includes(q) || String(n.short_description ?? "").toLowerCase().includes(q)))
    .slice(0, 6)
    .forEach((n) => {
      out.push({
        result_group: "Government Jobs",
        id: String(n.id),
        title: String(n.title),
        slug: String(n.slug),
        url_path: `/notifications/${n.slug}`,
        subtitle: String(n.source_organisation_name ?? n.short_description ?? ""),
        rank: 1,
      });
    });

  db.exams
    .filter((e) => e.publication_status === "published" && String(e.title).toLowerCase().includes(q))
    .slice(0, 6)
    .forEach((e) => {
      out.push({
        result_group: "Examinations",
        id: String(e.id),
        title: String(e.title),
        slug: String(e.slug),
        url_path: `/exams/${e.slug}`,
        subtitle: String(e.short_name ?? "Examination Profile"),
        rank: 1,
      });
    });

  db.syllabus_topics
    .filter((t) => t.publication_status === "published" && String(t.title).toLowerCase().includes(q))
    .slice(0, 6)
    .forEach((t) => {
      const sub = db.syllabus_subjects.find((s) => s.id === t.subject_id);
      const syl = sub ? db.syllabuses.find((sy) => sy.id === sub.syllabus_id) : null;
      const ex = syl ? db.exams.find((e) => e.id === syl.exam_id) : null;
      if (ex && sub) {
        out.push({
          result_group: "Syllabus",
          id: String(t.id),
          title: `${ex.short_name || ex.title} — ${sub.title}: ${t.title}`,
          slug: String(t.slug),
          url_path: `/exams/${ex.slug}/syllabus/${sub.slug}/${t.slug}`,
          subtitle: "Syllabus Topic",
          rank: 1,
        });
      }
    });

  db.study_materials
    .filter((m) => m.publication_status === "published" && String(m.title).toLowerCase().includes(q))
    .slice(0, 6)
    .forEach((m) => {
      out.push({
        result_group: "Study Materials",
        id: String(m.id),
        title: String(m.title),
        slug: String(m.slug),
        url_path: `/study-materials/${m.slug}`,
        subtitle: String(m.resource_category ?? "Study Material"),
        rank: 1,
      });
    });

  db.articles
    .filter((a) => a.publication_status === "published" && String(a.title).toLowerCase().includes(q))
    .slice(0, 6)
    .forEach((a) => {
      out.push({
        result_group: "Articles",
        id: String(a.id),
        title: String(a.title),
        slug: String(a.slug),
        url_path: `/articles/${a.slug}`,
        subtitle: String(a.excerpt ?? ""),
        rank: 1,
      });
    });

  db.current_affairs
    .filter((c) => c.publication_status === "published" && String(c.title).toLowerCase().includes(q))
    .slice(0, 6)
    .forEach((c) => {
      out.push({
        result_group: "Current Affairs",
        id: String(c.id),
        title: String(c.title),
        slug: String(c.slug),
        url_path: `/current-affairs/${c.slug}`,
        subtitle: String(c.affairs_date ?? ""),
        rank: 1,
      });
    });

  return out;
}
