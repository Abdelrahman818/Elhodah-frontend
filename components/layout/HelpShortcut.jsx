import Link from "next/link";
import { CircleHelp } from "lucide-react";

export default function HelpShortcut() {
  return (
    <Link
      href="/help"
      aria-label="افتح مركز المساعدة"
      className="fixed bottom-5 left-5 z-40 inline-flex min-h-12 items-center gap-2 rounded-full bg-emerald-800 px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-emerald-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
    >
      <CircleHelp size={19} aria-hidden="true" />
      <span>المساعدة</span>
    </Link>
  );
}
