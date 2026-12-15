import Link from "next/link";
import { excerpt, formatDate } from "@/lib/format";
import Image from "next/image";

type Props = {
  a: {
    id: string;
    slug: string;
    headline: string;
    main: string;
    postdate: Date;
    authors: { name: string };
    categories: { name: string };
    cover_image: string | null;
  };
};

export default function CardArticle({ a }: Props) {
  const hasImage = Boolean(a.cover_image);

  return (
    <article className="relative isolate flex overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 md:block">
      {a.cover_image && (
        <div className="pointer-events-none relative w-28 shrink-0 sm:w-40 md:absolute md:inset-x-0 md:top-0 md:-z-10 md:h-44 md:w-auto">
          <Image
            src={a.cover_image}
            alt={a.slug}
            loading="eager"
            fetchPriority="high"
            fill
            sizes="(min-width: 1024px) 320px, (min-width: 768px) 100vw, (min-width: 640px) 160px, 112px"
            className="object-cover md:mask-[linear-gradient(to_bottom,black_40%,transparent_90%)]"
          />
          <div className="absolute inset-x-0 bottom-0 hidden h-24 backdrop-blur-lg mask-[linear-gradient(to_bottom,transparent,black)] md:block" />
        </div>
      )}

      <div
        className={`relative min-w-0 flex-1 p-3 md:p-4 ${a.cover_image ? "md:pt-32" : ""}`}
      >
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
          {a.categories.name}
        </p>

        <h3 className="mt-1 text-base font-semibold leading-snug md:text-lg">
          <Link href={`/articles/${a.slug}`} className="hover:underline">
            {a.headline}
          </Link>
        </h3>

        <p className={`mt-2 line-clamp-2 md:text-sm text-xs text-zinc-600 dark:text-zinc-400 md:line-clamp-none ${hasImage ? "hidden md:block" : "" }`}>
          {excerpt(a.main, 150)}
        </p>

        <p className="mt-3 text-xs text-zinc-500">
          {a.authors.name} · {formatDate(a.postdate)}
        </p>
      </div>
    </article>
  );
}
