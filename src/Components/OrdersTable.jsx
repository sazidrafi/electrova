"use client";

import { Button, Chip, Table, toast } from "@heroui/react";

// change these to match the statuses your backend uses
const statusColor = {
  pending: "warning",
  approved: "success",
  rejected: "danger",
  cancelled: "danger",
};

const OrdersTable = ({ orders }) => {
  const handleCopy = (id) => {
    navigator.clipboard.writeText(id);
    toast.success("Order ID copied");
  };

  if (orders.length === 0) {
    return (
      <p className="py-10 text-center text-muted">You have no orders yet.</p>
    );
  }

  return (
    <Table>
      <Table.ScrollContainer>
        <Table.Content aria-label="My orders" className="min-w-175">
          <Table.Header>
            <Table.Column isRowHeader>Order</Table.Column>
            <Table.Column>Date</Table.Column>
            <Table.Column>Items</Table.Column>
            <Table.Column>Payment</Table.Column>
            <Table.Column>Total</Table.Column>
            <Table.Column>Status</Table.Column>
            <Table.Column>Action</Table.Column>
          </Table.Header>

          <Table.Body>
            {orders.map((order) => (
              <Table.Row key={order._id} id={order._id}>
                <Table.Cell>#{order._id.slice(-6).toUpperCase()}</Table.Cell>

                <Table.Cell>
                  {new Date(order.createdAt).toLocaleDateString("en-GB")}
                </Table.Cell>

                <Table.Cell>
                  {order.items.map((item) => (
                    <p key={item._id}>
                      {item.productName} × {item.quantity}
                    </p>
                  ))}
                </Table.Cell>

                <Table.Cell>
                  {order.paymentMethod === "cod"
                    ? "Cash on delivery"
                    : order.paymentMethod}
                </Table.Cell>

                <Table.Cell>${order.total}</Table.Cell>

                <Table.Cell>
                  <Chip
                    size="sm"
                    variant="soft"
                    color={statusColor[order.status] || "default"}
                  >
                    <Chip.Label className="capitalize">
                      {order.status}
                    </Chip.Label>
                  </Chip>
                </Table.Cell>

                <Table.Cell>
                  <Button
                    size="sm"
                    variant="ghost"
                    onPress={() => handleCopy(order._id)}
                  >
                    Copy ID
                  </Button>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Content>
      </Table.ScrollContainer>
    </Table>
  );
};

export default OrdersTable;