import Link from "next/link";
import { projectReading } from "@/lib/project-reading";

export function ProjectReading({ path }: { path: string }) {
  const reading = projectReading[path];
  if (!reading) return null;

  return (
    <p className="ed-body max-w-[62ch]">
      {reading.before}
      <Link href={reading.href} className="underline underline-offset-2">
        {reading.label}
      </Link>
      {reading.after}
    </p>
  );
}
