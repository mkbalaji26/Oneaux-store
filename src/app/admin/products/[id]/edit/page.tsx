import { notFound } from "next/navigation";
import { getProductById } from "@/lib/products";
import { ProductForm } from "@/components/admin/ProductForm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Edit Product",
};

interface EditProductPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditProductPage({ params }: EditProductPageProps) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) notFound();

  return (
    <div className="container-shell py-10 max-w-5xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Edit {product.name}</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Update product copy, visibility, or add, edit, and remove variants.
        </p>
      </div>

      <ProductForm mode="edit" initialProduct={product} />
    </div>
  );
}
