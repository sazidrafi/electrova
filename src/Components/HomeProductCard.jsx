"use client";

import { getUser } from "@/app/lib/auth-storage";
import { CircleDollar } from "@gravity-ui/icons";
import { Avatar, Button, Card } from "@heroui/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useEffect } from "react";

const HomeProductCard = ({ item }) => {
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const storedUser = getUser();
    const setuser = () => {
      const validUser = storedUser && storedUser !== "null" ? storedUser : null;
      setUser(validUser);
    };
    setuser();
  }, []);
  const userid = user?._id;
  const router = useRouter();

  const {
    _id,
    title = "Untitled Product",
    description = "No description available",
    ratings = 0,
    discountedPrice,
    images,
  } = item || {};
  const image = images[0];

  const handleClick = () => {
    const addToCart = async () => {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/v1/products/cart`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userId: userid,
            productId: _id,
            quantity: 1,
            productName: title,
            productPrice: discountedPrice,
          }),
        },
      );
      router.push(`/checkout`);
    };
    addToCart();
  };

  const seeProductDetails = () => { 
    router.push(`/products/${_id}`);
  }

  return (
    <Card onClick={seeProductDetails} className="cursor-pointer">
      <Card.Header>
        <Avatar className="size-50 w-full rounded-xl hover:scale-103 duration-500">
          <Avatar.Image alt={title} src={image || "/placeholder.png"} />
          <Avatar.Fallback>{title.slice(0, 21)}</Avatar.Fallback>
        </Avatar>
      </Card.Header>

      <Card.Content className="mt-1 gap-2">
        <p className="text-xl leading-6 font-medium">{title.slice(0, 21)}</p>

        <p className="text-sm text-muted truncate">{description}</p>

        <p className="text-md text-muted">⭐ {ratings} / 5</p>

        <div className="flex justify-between items-center p-1">
          <p className="flex text-lg font-semibold items-center gap-1">
            <CircleDollar className="w-6 h-6" />
            {discountedPrice.toLocaleString("en-US")}
          </p>

          <Button
            variant="outline"
            onClick={(e) => {
              e.stopPropagation();
              handleClick();
            }}
          >
            Buy Now
          </Button>
        </div>
      </Card.Content>
    </Card>
  );
};

export default HomeProductCard;
