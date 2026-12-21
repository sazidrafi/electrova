import { ArrowUpRightFromSquare } from "@gravity-ui/icons";
import { Button } from "@heroui/react";
import Image from "next/image";
// import { useEffect, useState } from "react";

const FeaturedProduct = ({ product }) => {
  // console.log(product.description);
  // const url = process.env.NEXT_PUBLIC_SERVER_URL;
  // const [products, setProducts] = useState([]);
  // useEffect(() => {
  //   const fetchData = async () => {
  //     const res = await fetch(`${url}/api/v1/products`);
  //     const data = await res.json();
  //     setProducts(data.data.filter((product) => product.isFeatured === true));
  //     // if (products.length > 0) {
  //     //   setLoading(false);
  //     // }
  //   };

  //   fetchData();
  // });
  const {
    _id,
    title = "Untitled Product",
    description = "No description available",
    ratings = 0,
    discountedPrice,
    images,
  } = product;
  return (
    <div className="">
      {/* <div className="relative">
        <Image
          src="https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=500&h=500&q=80"
          alt="Electronics product"
          width={450}
          height={650}
          className="h-163 w-113 rounded-xl object-cover"
        />

        <div className="absolute bottom-10 w-75 left-6 z-10 text-white">
          <p className="text-2xl font-bold">Power in Every Pixel</p>

          <p className="mt-2 text-xl">
            Shop the latest laptops for work, gaming and more
          </p>

          <Button
            variant="secondary"
            className="mt-5 rounded bg-orange-400 p-5 text-xl text-white"
          >
            Buy Now
            <ArrowUpRightFromSquare className="h-5 w-5" />
          </Button>
        </div>
      </div>

      <div className="relative">
        <Image
          src="https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=500&h=500&q=80"
          alt="Electronics product"
          width={450}
          height={650}
          className="h-163 w-113 rounded-xl object-cover"
        />

        <div className="absolute bottom-10 w-75 left-6 z-10 text-white">
          <p className="text-2xl font-bold">Power in Every Pixel</p>

          <p className="mt-2 text-xl">
            Shop the latest laptops for work, gaming and more
          </p>

          <Button
            variant="secondary"
            className="mt-5 rounded bg-orange-400 p-5 text-xl text-white"
          >
            Buy Now
            <ArrowUpRightFromSquare className="h-5 w-5" />
          </Button>
        </div>
      </div> */}

      <div className="relative">
        <Image
          src="https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=500&h=500&q=80"
          alt="Electronics product"
          width={450}
          height={650}
          className="h-163 w-113 rounded-xl object-cover"
        />

        <div className="absolute bottom-10 w-75 left-6 z-10 text-white">
          <p className="text-2xl font-bold">{description}</p>

          <p className="mt-2 text-xl">
            Shop the latest laptops for work, gaming and more
          </p>

          <Button
            variant="secondary"
            className="mt-5 rounded bg-orange-400 p-5 text-xl text-white"
          >
            Buy Now
            <ArrowUpRightFromSquare className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default FeaturedProduct;
