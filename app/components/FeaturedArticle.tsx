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
      className="relative isolate overflow-hidden rounded-xl border-b border-zinc-200 pb-8 dark:border-zinc-800"
    >
      {featured.cover_image && (
        <div className="pointer-events-none absolute inset-x-0 -z-10 h-full">
          <Image
            src={featured.cover_image}
            alt={featured.slug}
            fill
            sizes="100vw"
            className="object-cover"
            loading="eager"
          />
          <div className="absolute inset-0 mask-[linear-gradient(to_right,black_40%,transparent_75%)]">
            <Image
              src={featured.cover_image!}
              alt=""
              aria-hidden
              fill
              sizes="100vw"
              className="scale-110 object-cover blur-2xl"
            />
          </div>
          <div className="absolute inset-y-0 left-0 w-full bg-white/70 mask-[linear-gradient(to_right,black_75%,transparent_95%)] dark:bg-zinc-950/70 sm:w-3/4" />
        </div>
      )}
      <div className="px-4 py-6 sm:pr-[40%]">
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
          {featured.categories.name}
        </p>
        <h1 className="mt-2 text-3xl font-bold leading-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl">
          <Link href={`/articles/${featured.slug}`} className="hover:underline">
            {featured.headline}
          </Link>
        </h1>
        <p className="mt-3 max-w-2xl text-lg text-zinc-700 dark:text-zinc-300">
          {excerpt(featured.main, 220)}
        </p>
        <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
          By {featured.authors.name} · {formatDate(featured.postdate)}
        </p>
      </div>
    </article>
  );
}
