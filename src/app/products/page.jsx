import ProductsClient from "@/Components/ProductsClient";

const ProductsPage = async () => {
  const url = process.env.NEXT_PUBLIC_SERVER_URL;

  let categories = [];
  let products = [];

  try {
    //* fetch all categories
    const categoryRes = await fetch(`${url}/categories`);
    if (!categoryRes.ok) throw new Error("Failed to fetch categories");
    categories = await categoryRes.json();

    //* fetch all products
    const productRes = await fetch(`${url}/api/v1/products`);
    products = await productRes.json();
    if (!products.success) throw new Error("Failed to fetch products");
  } catch (error) {
    console.log(error?.message);
  }

  return (
    <div>
      <ProductsClient categories={categories} products={products.data} />
    </div>
  );
};

export default ProductsPage;
