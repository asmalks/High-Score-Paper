import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getPreviewDb } from "@/lib/preview/local-store";

export async function getAdminTaxonomies() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    const db = getPreviewDb();
    return {
      organisations: db.organisations.map((o) => ({ id: String(o.id), name: String(o.name) })),
      boards: db.recruitment_boards.map((b) => ({ id: String(b.id), name: String(b.name) })),
      departments: db.departments.map((d) => ({ id: String(d.id), name: String(d.name) })),
      states: db.states.map((s) => ({ id: String(s.id), name: String(s.name) })),
      uts: db.union_territories.map((u) => ({ id: String(u.id), name: String(u.name) })),
      jobCategories: db.job_categories.map((c) => ({ id: String(c.id), name: String(c.name) })),
      employmentTypes: db.employment_types.map((e) => ({ id: String(e.id), name: String(e.name) })),
      qualifications: db.qualifications.map((q) => ({ id: String(q.id), name: String(q.name) })),
      exams: db.exams.map((e) => ({ id: String(e.id), name: String(e.title), title: String(e.title) })),
      examCategories: db.exam_categories.map((c) => ({ id: String(c.id), name: String(c.name) })),
      articleCategories: db.article_categories.map((c) => ({ id: String(c.id), name: String(c.name) })),
      caCategories: db.current_affairs_categories.map((c) => ({ id: String(c.id), name: String(c.name) })),
      authors: db.authors.map((a) => ({ id: String(a.id), name: String(a.name) })),
      officialSources: db.official_sources.map((s) => ({ id: String(s.id), name: String(s.source_name) })),
    };
  }

  const [
    orgs,
    boards,
    depts,
    states,
    uts,
    jobCats,
    empTypes,
    quals,
    exams,
    examCats,
    artCats,
    caCats,
    authors,
    sources,
  ] = await Promise.all([
    supabase.from("organisations").select("id, name").order("name"),
    supabase.from("recruitment_boards").select("id, name").order("name"),
    supabase.from("departments").select("id, name").order("name"),
    supabase.from("states").select("id, name").order("sort_order"),
    supabase.from("union_territories").select("id, name").order("sort_order"),
    supabase.from("job_categories").select("id, name").order("sort_order"),
    supabase.from("employment_types").select("id, name").order("name"),
    supabase.from("qualifications").select("id, name").order("sort_order"),
    supabase.from("exams").select("id, title").order("title"),
    supabase.from("exam_categories").select("id, name").order("sort_order"),
    supabase.from("article_categories").select("id, name").order("sort_order"),
    supabase.from("current_affairs_categories").select("id, name").order("sort_order"),
    supabase.from("authors").select("id, name").order("name"),
    supabase.from("official_sources").select("id, source_name").order("source_name"),
  ]);

  return {
    organisations: orgs.data ?? [],
    boards: boards.data ?? [],
    departments: depts.data ?? [],
    states: states.data ?? [],
    uts: uts.data ?? [],
    jobCategories: jobCats.data ?? [],
    employmentTypes: empTypes.data ?? [],
    qualifications: quals.data ?? [],
    exams: (exams.data ?? []).map((e) => ({ id: e.id, name: e.title, title: e.title })),
    examCategories: examCats.data ?? [],
    articleCategories: artCats.data ?? [],
    caCategories: caCats.data ?? [],
    authors: authors.data ?? [],
    officialSources: (sources.data ?? []).map((s) => ({ id: s.id, name: s.source_name })),
  };
}
