"use client";
import {
  Button,
  FieldError,
  Form,
  Input,
  Label,
  TextField,
} from "@heroui/react";
import FeaturedProduct from "@/Components/FeaturedProduct";
import HeroSlider from "@/Components/HeroSlider";
import Link from "next/link";
import HomeProductCard from "@/Components/HomeProductCard";
import { useEffect, useState } from "react";

export default function Home() {
  const [products, setProducts] = useState([]);
  const url = process.env.NEXT_PUBLIC_SERVER_URL;
  const [loading, setLoading] = useState(true);
  const [isfeatured, setIsfeatured] = useState([]);

  const onSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {};
    // Convert FormData to plain object
    formData.forEach((value, key) => {
      data[key] = value.toString();
    });
    alert(`Form submitted with: ${JSON.stringify(data, null, 2)}`);
  };

  useEffect(() => {
    const fetchData = async () => {
      const res = await fetch(`${url}/api/v1/products`);
      const data = await res.json();
      setProducts(data.data.filter((product) => product.isPopular === true));
      setIsfeatured(
        data.data.filter(
          (product) =>
            product.isFeatured === true && product.isPopular === false,
        ),
      );
      if (products.length > 0) {
        setLoading(false);
      }
    };

    fetchData();
  }, [url, products.length]);

  return (
    <div className="mb-10">
      <HeroSlider />
      <div className="mx-auto w-full max-w-360 px-4 py-6 md:px-8">
        <div className="mt-5 mb-12"></div>
        <p className="text-3xl">Popular Products</p>

        <div className="products grid sm:grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-9 mt-7 mb-10">
          {loading ? (
            <p>Loading...</p>
          ) : (
            products.map((item) => (
              <HomeProductCard key={item._id} item={item} />
            ))
          )}
        </div>

        <div className="text-center m-10">
          <Link href="/products">
            <Button className="bg-white text-gray-500 rounded-none pl-15 pr-15 p-6 text-xl font-normal border">
              See More
            </Button>
          </Link>
        </div>

        <div className="featured_product mt-14 text-center mb-10">
            <h1 className="text-3xl font-semibold">Featured Products</h1>
            <div className="w-28 h-1 bg-orange-500 mx-auto mt-2 mb-5"></div>
          <div className="grid sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-15">
            {isfeatured.map((product, idx) => (
              <FeaturedProduct key={idx} product={product} />
            ))}
          </div>
        </div>

        <div className="featured_product mt-14 text-center mb-5">
          <h1 className="text-3xl font-semibold">
            Get in touch for queries about upcoming products
          </h1>
          <div className="w-180 h-1 bg-orange-500 mx-auto mt-2"></div>
        </div>

        <div className="getInTouchFrom flex items-center justify-center">
          <Form className="flex w-150 flex-col gap-4" onSubmit={onSubmit}>
            <TextField name="message" type="text">
              <Label className="text-lg">
                Let us know about your interests
              </Label>
              <Input placeholder="write you message here..." />
              <FieldError />
            </TextField>
            <div className="flex gap-2">
              <Button type="submit">Send</Button>
              <Button type="reset" variant="secondary">
                Reset
              </Button>
            </div>
          </Form>
        </div>
      </div>
    </div>
  );
}
