import type { Metadata } from "next";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { isValidLocale } from "@/lib/i18n/config";
import { notFound } from "next/navigation";
import { getPublishedProducts } from "@/server/queries/products";
import { EntryList, EntryRow, PageHeading } from "@/components/public/editorial";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = await getDictionary(locale);
  return {
    title: `${dict.common?.shop} — MSB Japan`,
    description:
      locale === "ja"
        ? "マンガラ・シュリー・ブーティ・ジャパンのオンラインショップ"
        : "Mangala Shri Bhuti Japan Online Shop",
  };
}

export default async function ShopPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const dict = await getDictionary(locale as Locale);
  const products = await getPublishedProducts();

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <PageHeading>{dict.common?.shop}</PageHeading>

      {products.length === 0 ? (
        <p className="mt-10 text-charcoal-500">
          {locale === "ja"
            ? "現在販売中の商品はありません。"
            : "No products available at this time."}
        </p>
      ) : (
        <EntryList className="mt-12">
          {products.map((product) => {
            const slug =
              locale === "en" && product.slugEn ? product.slugEn : product.slugJa;
            const name =
              locale === "en" && product.nameEn ? product.nameEn : product.nameJa;
            const description =
              locale === "en" && product.descriptionEn
                ? product.descriptionEn
                : product.descriptionJa;
            const prices = product.variants.map((v) => v.priceAmount);
            const minPrice = Math.min(...prices);
            const maxPrice = Math.max(...prices);

            return (
              <EntryRow
                key={product.id}
                href={`/${locale}/shop/${slug}`}
                title={name}
                media={
                  product.imageUrl && (
                    <img
                      src={product.imageUrl}
                      alt={name}
                      className="aspect-[4/3] w-full object-cover"
                    />
                  )
                }
                description={description && <span className="line-clamp-2">{description}</span>}
              >
                <p className="mt-3 text-sm text-burgundy-500">
                  {minPrice === maxPrice
                    ? `¥${minPrice.toLocaleString()}`
                    : `¥${minPrice.toLocaleString()} – ¥${maxPrice.toLocaleString()}`}
                </p>
              </EntryRow>
            );
          })}
        </EntryList>
      )}
    </div>
  );
}
