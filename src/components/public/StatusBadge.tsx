export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, { wrap: string; dot: string }> = {
    application_open: {
      wrap: "bg-emerald-50 text-emerald-800 border-emerald-200/80",
      dot: "bg-emerald-500",
    },
    application_upcoming: {
      wrap: "bg-blue-50 text-blue-800 border-blue-200/80",
      dot: "bg-blue-500",
    },
    application_closed: {
      wrap: "bg-slate-100 text-slate-600 border-slate-200/80",
      dot: "bg-slate-400",
    },
    exam_scheduled: {
      wrap: "bg-indigo-50 text-indigo-800 border-indigo-200/80",
      dot: "bg-indigo-500",
    },
    admit_card_released: {
      wrap: "bg-amber-50 text-amber-800 border-amber-200/80",
      dot: "bg-amber-500",
    },
    result_published: {
      wrap: "bg-teal-50 text-teal-800 border-teal-200/80",
      dot: "bg-teal-500",
    },
    cancelled: {
      wrap: "bg-red-50 text-red-700 border-red-200/80",
      dot: "bg-red-500",
    },
  };

  const labels: Record<string, string> = {
    application_open: "Open",
    application_upcoming: "Upcoming",
    application_closed: "Closed",
    exam_scheduled: "Exam Scheduled",
    admit_card_released: "Admit Card",
    result_published: "Result Out",
    cancelled: "Cancelled",
  };

  const theme = styles[status] ?? {
    wrap: "bg-slate-100 text-slate-700 border-slate-200",
    dot: "bg-slate-400",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${theme.wrap}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${theme.dot}`} />
      {labels[status] ?? status.replace(/_/g, " ")}
    </span>
  );
}
