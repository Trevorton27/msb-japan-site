"use server";

import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth/rbac";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { revalidatePath } from "next/cache";

// A route pattern, not a URL (see revalidatePublic in ./content): covers
// /ja|en/shop and every product page beneath it.
const SHOP_ROUTE = "/[locale]/(public)/shop";

export interface ProductFormValues {
  slugJa: string;
  slugEn?: string;
  nameJa: string;
  nameEn?: string;
  descriptionJa?: string;
  descriptionEn?: string;
  imageUrl?: string;
  active?: boolean;
  sortOrder?: number;
  variants: VariantFormValues[];
}

export interface VariantFormValues {
  id?: string;
  nameJa: string;
  nameEn?: string;
  sku?: string;
  priceAmount: number;
  stockQuantity: number;
  active?: boolean;
}

export async function createProduct(data: ProductFormValues) {
  await requirePermission(PERMISSIONS.COMMERCE_MANAGE);

  await db.product.create({
    data: {
      slugJa: data.slugJa,
      slugEn: data.slugEn || null,
      nameJa: data.nameJa,
      nameEn: data.nameEn || null,
      descriptionJa: data.descriptionJa || null,
      descriptionEn: data.descriptionEn || null,
      imageUrl: data.imageUrl || null,
      active: data.active ?? true,
      sortOrder: data.sortOrder ?? 0,
      variants: {
        create: data.variants.map((v) => ({
          nameJa: v.nameJa,
          nameEn: v.nameEn || null,
          sku: v.sku || null,
          priceAmount: v.priceAmount,
          stockQuantity: v.stockQuantity,
          active: v.active ?? true,
        })),
      },
    },
  });

  revalidatePath("/admin/products");
  revalidatePath(SHOP_ROUTE, "layout");
  return { success: true };
}

export async function updateProduct(id: string, data: ProductFormValues) {
  await requirePermission(PERMISSIONS.COMMERCE_MANAGE);

  // Update product fields
  await db.product.update({
    where: { id },
    data: {
      slugJa: data.slugJa,
      slugEn: data.slugEn || null,
      nameJa: data.nameJa,
      nameEn: data.nameEn || null,
      descriptionJa: data.descriptionJa || null,
      descriptionEn: data.descriptionEn || null,
      imageUrl: data.imageUrl || null,
      active: data.active ?? true,
      sortOrder: data.sortOrder ?? 0,
    },
  });

  // Upsert variants
  const existingVariantIds = new Set(
    data.variants.filter((v) => v.id).map((v) => v.id!)
  );

  // Delete removed variants
  await db.productVariant.deleteMany({
    where: { productId: id, id: { notIn: [...existingVariantIds] } },
  });

  // Upsert each variant
  for (const v of data.variants) {
    if (v.id) {
      await db.productVariant.update({
        where: { id: v.id },
        data: {
          nameJa: v.nameJa,
          nameEn: v.nameEn || null,
          sku: v.sku || null,
          priceAmount: v.priceAmount,
          stockQuantity: v.stockQuantity,
          active: v.active ?? true,
        },
      });
    } else {
      await db.productVariant.create({
        data: {
          productId: id,
          nameJa: v.nameJa,
          nameEn: v.nameEn || null,
          sku: v.sku || null,
          priceAmount: v.priceAmount,
          stockQuantity: v.stockQuantity,
          active: v.active ?? true,
        },
      });
    }
  }

  revalidatePath("/admin/products");
  revalidatePath(`/admin/products/${id}`);
  revalidatePath(SHOP_ROUTE, "layout");
  return { success: true };
}

export async function deleteProduct(
  id: string
): Promise<{ success: true } | { success: false; reason: "HAS_ORDERS" }> {
  await requirePermission(PERMISSIONS.COMMERCE_MANAGE);

  // Order items keep a reference to the variant they sold, so a product
  // that has been ordered stays (it can be made inactive instead).
  const ordered = await db.orderItem.count({
    where: { variant: { productId: id } },
  });
  if (ordered > 0) return { success: false, reason: "HAS_ORDERS" };

  // Cart items also reference variants but are transient: drop them, then
  // the product (its variants cascade).
  await db.$transaction([
    db.cartItem.deleteMany({ where: { variant: { productId: id } } }),
    db.product.delete({ where: { id } }),
  ]);

  revalidatePath("/admin/products");
  revalidatePath(SHOP_ROUTE, "layout");
  return { success: true };
}

export async function adjustInventory(
  variantId: string,
  quantity: number,
  reason: string
) {
  await requirePermission(PERMISSIONS.COMMERCE_MANAGE);

  await db.$transaction([
    db.productVariant.update({
      where: { id: variantId },
      data: { stockQuantity: { increment: quantity } },
    }),
    db.inventoryAdjustment.create({
      data: { variantId, quantity, reason },
    }),
  ]);

  revalidatePath("/admin/products");
  return { success: true };
}
