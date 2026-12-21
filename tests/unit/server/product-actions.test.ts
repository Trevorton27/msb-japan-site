import { describe, it, expect, vi, beforeEach } from "vitest";
import { existsSync } from "node:fs";
import path from "node:path";

// A product whose variants were ever ordered must not be deleted: order
// items reference the variant with no cascade. Otherwise its cart items go
// with it and the public shop is revalidated.

const revalidatePath = vi.fn();
const orderItemCount = vi.fn();
const cartItemDeleteMany = vi.fn();
const productDelete = vi.fn();
const transaction = vi.fn();

vi.mock("next/cache", () => ({
  revalidatePath: (...args: unknown[]) => revalidatePath(...args),
}));
vi.mock("@/lib/auth/rbac", () => ({
  requirePermission: vi.fn(),
}));
vi.mock("@/lib/db", () => ({
  db: {
    orderItem: { count: (...args: unknown[]) => orderItemCount(...args) },
    cartItem: {
      deleteMany: (...args: unknown[]) => cartItemDeleteMany(...args),
    },
    product: { delete: (...args: unknown[]) => productDelete(...args) },
    $transaction: (...args: unknown[]) => transaction(...args),
  },
}));

const { deleteProduct } = await import("@/server/actions/products");

beforeEach(() => vi.clearAllMocks());

describe("deleteProduct", () => {
  it("refuses a product that has orders and deletes nothing", async () => {
    orderItemCount.mockResolvedValue(2);

    const result = await deleteProduct("prod_1");

    expect(result).toEqual({ success: false, reason: "HAS_ORDERS" });
    expect(orderItemCount).toHaveBeenCalledWith({
      where: { variant: { productId: "prod_1" } },
    });
    expect(transaction).not.toHaveBeenCalled();
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("removes cart items and the product together, then revalidates", async () => {
    orderItemCount.mockResolvedValue(0);

    const result = await deleteProduct("prod_1");

    expect(result).toEqual({ success: true });
    expect(cartItemDeleteMany).toHaveBeenCalledWith({
      where: { variant: { productId: "prod_1" } },
    });
    expect(productDelete).toHaveBeenCalledWith({ where: { id: "prod_1" } });
    expect(transaction).toHaveBeenCalledOnce();
    expect(revalidatePath).toHaveBeenCalledWith("/admin/products");
    // A route pattern: "/ja/shop" with "layout" would match nothing.
    expect(revalidatePath).toHaveBeenCalledWith(
      "/[locale]/(public)/shop",
      "layout"
    );
    expect(existsSync(path.join("src/app", "/[locale]/(public)/shop"))).toBe(
      true
    );
  });
});
