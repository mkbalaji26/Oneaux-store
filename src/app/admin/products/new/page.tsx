import { ProductForm } from "@/components/admin/ProductForm";

export const metadata = {
  title: "Add Product",
};

export default function NewProductPage() {
  return (
    <div className="container-shell py-10 max-w-5xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Add New Product</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Create a listing and configure one or more variants with SKU, pricing, and stock.
        </p>
      </div>

      <ProductForm mode="create" />
    </div>
  );
}
