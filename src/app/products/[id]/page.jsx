import ProductDetailsCard from "@/Components/ProductDetailsCard";


const ProductDetailsPage = async ({ params }) => {
  const { id } = await params;
  let product;
  try {
    const res = await fetch(
    `${process.env.NEXT_PUBLIC_SERVER_URL}/api/v1/products/${id}`,
  );
    const data = await res.json();
    if (!data.success) { 
      throw new Error("Product details not found")
    }
    product = data.data
  } catch (error) {
    console.log(error?.message);
  }

  return (
    <div className="container mx-auto m-5 mb-15">
      <ProductDetailsCard product={product}/>
    </div>
  );
};

export default ProductDetailsPage;
