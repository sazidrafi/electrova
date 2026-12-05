"use client";

import { Button } from "@heroui/react";
import { authClient } from "../lib/auth-client";
import { useRouter } from "next/navigation";

const DashboardPage = () => {
  const router = useRouter();
  
  return (
    <div className="container mx-auto m-10 p-5">
      <h2>This is dashboard page!</h2>
    </div>
  );
};

export default DashboardPage;
