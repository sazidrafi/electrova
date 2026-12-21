"use client";
import ProductsClient from "@/Components/ProductsClient";
import { getToken } from "../lib/auth-storage";
import { useEffect, useState } from "react";

const ProductsPage = () => {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const fetchData = async () => {
      try {
        const url = process.env.NEXT_PUBLIC_SERVER_URL;
        const token = getToken();

        const categoryRes = await fetch(`${url}/api/v1/categories`);
        const categoryData = await categoryRes.json();

        const productRes = await fetch(`${url}/api/v1/products`, {
          headers: {
            Authorization: `${token}`,
          },
        });

        const productData = await productRes.json();
        if (!categoryData.success || !productData.success) {
          throw new Error("Failed to fetch data");
        }

        setCategories(categoryData.data);
        setProducts(productData.data);
      } catch (error) {
        console.error("Fetch Error:", error);
      }
      setLoading(false);
    };

    fetchData();
  }, []);

  return (
    <div className="container mx-auto mt-10 mb-10">
      { loading ?<p>Products loading...</p> :<ProductsClient categories={categories} products={products} />}
      
    </div>
  );
};

export default ProductsPage;
