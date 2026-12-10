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
    <article className="relative isolate overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800">
      {a.cover_image && (
        <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-44">
          {/* Image, faded out toward the bottom */}
          <Image
            src={a.cover_image}
            alt={a.slug}
            fill
            sizes="(min-width: 1024px) 320px, 100vw"
            className="object-cover mask-[linear-gradient(to_bottom,black_40%,transparent_90%)]"
          />
          {/* Progressive blur on the lower part of the image */}
          <div className="absolute inset-x-0 bottom-0 h-24 backdrop-blur-lg mask-[linear-gradient(to_bottom,transparent,black)]" />
        </div>
      )}

      <div className={`relative p-4 ${hasImage ? "pt-32" : ""}`}>
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
          {a.categories.name}
        </p>

        <h3 className="mt-1 text-lg font-semibold leading-snug">
          <Link href={`/articles/${a.slug}`} className="hover:underline">
            {a.headline}
          </Link>
        </h3>

        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          {excerpt(a.main)}
        </p>

        <p className="mt-3 text-xs text-zinc-500">
          {a.authors.name} · {formatDate(a.postdate)}
        </p>
      </div>
    </article>
  );
}
