import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/auth/rbac";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { getProductById } from "@/server/queries/products";
import { ProductForm } from "@/components/admin/product-form";
import { DeleteButton } from "@/components/admin/delete-button";
import { deleteProduct } from "@/server/actions/products";
import { getAdminLocale } from "@/lib/admin-locale";
import { getLabels } from "@/lib/admin-labels";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requirePermission(PERMISSIONS.COMMERCE_MANAGE);
  const { id } = await params;
  const [product, locale] = await Promise.all([
    getProductById(id),
    getAdminLocale(),
  ]);
  if (!product) notFound();
  const l = getLabels(locale);

  return (
    <div>
      <div className="mb-6 flex items-center gap-4">
        <h1 className="text-2xl font-bold">Edit Product</h1>
        <div className="ml-auto">
          <DeleteButton
            action={deleteProduct.bind(null, product.id)}
            redirectTo="/admin/products"
            title={l.deleteProductTitle}
            body={l.deleteProductBody}
            labels={l}
            reasons={{ HAS_ORDERS: l.productHasOrders }}
          />
        </div>
      </div>
      <ProductForm
        initialData={{
          id: product.id,
          slugJa: product.slugJa,
          slugEn: product.slugEn ?? undefined,
          nameJa: product.nameJa,
          nameEn: product.nameEn ?? undefined,
          descriptionJa: product.descriptionJa ?? undefined,
          descriptionEn: product.descriptionEn ?? undefined,
          imageUrl: product.imageUrl ?? undefined,
          active: product.active,
          sortOrder: product.sortOrder,
          variants: product.variants.map((v) => ({
            id: v.id,
            nameJa: v.nameJa,
            nameEn: v.nameEn ?? undefined,
            sku: v.sku ?? undefined,
            priceAmount: v.priceAmount,
            stockQuantity: v.stockQuantity,
            active: v.active,
          })),
        }}
      />
    </div>
  );
}
