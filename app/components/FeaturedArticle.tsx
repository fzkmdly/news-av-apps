import Link from "next/link";
import { excerpt, formatDate } from "@/lib/format";
import Image from "next/image";

type Props = {
  featured: {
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

export default function FeaturedArticle({featured}: Props) {
  const hasImage = Boolean(featured.cover_image);

  return (
    <article
      key={featured.id}
      className="relative isolate overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950"
    >
      {featured.cover_image && (
        // Mobile: photo sits above the text. sm and up: photo fills the card behind it.
        <div className="relative aspect-video w-full sm:absolute sm:inset-0 sm:-z-10 sm:aspect-auto sm:h-full">
          <Image
            src={featured.cover_image}
            alt=""
            fill
            sizes="(min-width: 1280px) 1280px, 100vw"
            className="object-cover"
            loading="eager"
            fetchPriority="high"
          />
          <div className="absolute inset-0 hidden bg-linear-to-r from-white from-40% via-white/90 via-60% to-transparent sm:block dark:from-zinc-950 dark:via-zinc-950/90" />
        </div>
      )}

      <div
        className={`flex flex-col justify-center p-4 sm:min-h-80 sm:p-8 ${
          featured.cover_image ? "sm:w-3/5" : ""
        }`}
      >
        <p className="text-sm font-semibold text-blue-600 dark:text-blue-400">
          {featured.categories.name}
        </p>
        <h1 className="mt-2 text-balance text-2xl font-bold leading-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl lg:text-4xl">
          <Link href={`/articles/${featured.slug}`} className="hover:underline">
            {featured.headline}
          </Link>
        </h1>
        <p className="mt-3 line-clamp-3 max-w-prose text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
          {excerpt(featured.main, 220)}
        </p>
        <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
          By {featured.authors.name} · {formatDate(featured.postdate)}
        </p>
      </div>
    </article>
  );
}
