"use client";

import { useEffect, useState } from "react";
import { Avatar, Button, Card, Chip, Skeleton, toast } from "@heroui/react";
import OrdersTable from "./../../Components/OrdersTable";
import { getToken, getUser } from "../lib/auth-storage";

const DashboardPage = () => {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [isUserLoading, setIsUserLoading] = useState(true);
  const [loading, setLoading] = useState(true);

  // get the logged in user
  useEffect(() => {
    const loadUser = () => {
      const storedUser = getUser();
      const validUser = storedUser && storedUser !== "null" ? storedUser : null;
      setUser(validUser);
      setIsUserLoading(false);
      if (!validUser) setLoading(false);
    };
    loadUser();
  }, []);

  const userid = user?._id;

  // get the orders of that user (returns true if it worked)
  const fetchOrders = async (id) => {
    try {
      const token = getToken();
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/v1/orders/${id}`,
        {
          method: "GET",
          headers: {
            Authorization: `${token}`,
          },
        },
      );
      const result = await res.json();

      if (!result.success) {
        throw new Error(result.message || "Failed to fetch orders");
      }
      setOrders(Array.isArray(result.data) ? result.data : []);
      return true;
    } catch (error) {
      console.error("Error fetching orders:", error);
      setOrders([]);
      toast.danger("Could not load your orders");
      return false;
    } finally {
      setLoading(false);
    }
  };

  // runs only when the user id becomes available
  useEffect(() => {
    if (!userid) return;
    const getU = () => {
      fetchOrders(userid);
    };
    getU();
  }, [userid]);

  const handleRefresh = async () => {
    const ok = await fetchOrders(userid);
    if (ok) toast.success("Orders updated");
  };

  // numbers for the small cards
  const pendingCount = orders.filter((o) => o.status === "pending").length;
  const approvedCount = orders.filter((o) => o.status === "approved").length;

  if (isUserLoading || loading) {
    return (
      <div className="container mx-auto flex flex-col gap-5 p-5">
        <Skeleton className="h-28 rounded-xl" />
        <Skeleton className="h-20 rounded-xl" />
        <Skeleton className="h-60 rounded-xl" />
      </div>
    );
  }

  if (!userid) {
    return (
      <p className="py-10 text-center text-muted">
        Please log in to view your dashboard.
      </p>
    );
  }

  return (
    <div className="container mx-auto flex flex-col gap-5 p-5">
      {/* User info */}
      <Card>
        <Card.Content className="flex flex-col items-center gap-4 p-5 sm:flex-row">
          {/* <Avatar className="size-16">
            <Avatar.Image src={user.image} alt={user.name} />
            <Avatar.Fallback>{user.name?.charAt(0)}</Avatar.Fallback>
          </Avatar> */}

          <div className="text-center sm:text-left">
            <h2 className="text-xl font-semibold">{user.name}</h2>
            <p className="text-sm text-muted">{user.email}</p>
          </div>

          {user.emailVerified && (
            <Chip color="success" variant="soft" className="sm:ml-auto">
              <Chip.Label>Email verified</Chip.Label>
            </Chip>
          )}
        </Card.Content>
      </Card>

      {/* Small summary cards */}
      <div className="grid grid-cols-3 gap-3">
        <Card>
          <Card.Content className="p-4">
            <p className="text-sm text-muted">Total orders</p>
            <p className="text-2xl font-semibold">{orders.length}</p>
          </Card.Content>
        </Card>
        <Card>
          <Card.Content className="p-4">
            <p className="text-sm text-muted">Pending</p>
            <p className="text-2xl font-semibold">{pendingCount}</p>
          </Card.Content>
        </Card>
        <Card>
          <Card.Content className="p-4">
            <p className="text-sm text-muted">Approved</p>
            <p className="text-2xl font-semibold">{approvedCount}</p>
          </Card.Content>
        </Card>
      </div>

      {/* Orders */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">My orders</h3>
        <Button size="sm" variant="secondary" onPress={handleRefresh}>
          Refresh
        </Button>
      </div>

      <OrdersTable orders={orders} />
    </div>
  );
};

export default DashboardPage;
