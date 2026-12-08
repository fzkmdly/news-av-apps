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
  return (
    <article className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
      {a.cover_image && (
        <div className="relative mb-3 aspect-video overflow-hidden rounded-lg">
          <Image
            src={a.cover_image}
            alt=""
            fill
            sizes="(min-width: 1024px) 320px, 100vw"
            className="object-cover"
          />
        </div>
      )}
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
    </article>
  );
}
