import ProductDetailsCard from "@/Components/ProductDetailsCard";
import React from "react";

const SearchedProductPage = async ({ searchParams }) => {
  const { value = "" } = await searchParams;
  let product;
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_SERVER_URL}/api/v1/products/search/${value}`,
    );
    const data = await res.json();
    if (!data.success) {
      throw new Error("Unknown searched product");
    }
    product = data.data;
  } catch (error) {
    console.log(error?.message);
  }
  return (
    <div className="container mx-auto m-5 mb-15">
      <h1 className="text-3xl">Products found {product.length} </h1>
      {product.map((p, idx) => (
        <ProductDetailsCard key={idx} product={p} />
      ))}
    </div>
  );
};

export default SearchedProductPage;
