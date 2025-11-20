import { defineWidgetConfig } from "@medusajs/admin-sdk";
import { AdminOrder, DetailWidgetProps } from "@medusajs/framework/types";
import { Badge, Container, Copy, Heading, Label, Text } from "@medusajs/ui";

const OrderDetailsInfoWidget = ({
  data: order,
}: DetailWidgetProps<AdminOrder>) => {
  if (!order) return null;

  return (
    <>
      <Container className="mb-4 flex flex-col gap-4">
        <Heading level="h2">Operator Informations</Heading>{" "}
        <div className="flex items-center gap-2">
          <Label className="">Operator reference </Label>
          <Badge color="green" className="flex gap-4">
            <Label>
              {order.payment_collections &&
              order.payment_collections[0] &&
              order.payment_collections[0].payments &&
              order.payment_collections[0].payments.length > 0 &&
              typeof order.payment_collections[0].payments[0].data
                ?.reference === "string"
                ? order.payment_collections[0].payments[0].data.reference.toUpperCase()
                : "N/A"}
            </Label>
            <Copy
              className="py-2"
              content={String(
                order.payment_collections?.[0]?.payments?.[0]?.data
                  ?.reference ?? ""
              )}
            />
          </Badge>
        </div>
        <div>
          <Label className="">Amount </Label>

          <Badge>
            {" "}
            {order.payment_collections?.[0]?.payments?.[0]?.data?.amount
              ? String(
                  order.payment_collections[0].payments[0].data.amount
                ).toUpperCase()
              : "N/A"}
          </Badge>
        </div>
        <div>
          <Label className="">Bank </Label>

          <Badge>
            {" "}
            {typeof order.payment_collections?.[0]?.payments?.[0]?.data
              ?.authorization === "object" &&
            order.payment_collections?.[0]?.payments?.[0]?.data
              ?.authorization !== null &&
            "bank" in
              order.payment_collections[0].payments[0].data.authorization
              ? String(
                  (
                    order.payment_collections[0].payments[0].data
                      .authorization as { bank?: string }
                  ).bank
                ).toUpperCase()
              : "N/A"}
          </Badge>
        </div>
        <div className="">
          <Label className="">channel </Label>

          <Badge>
            {" "}
            {typeof order.payment_collections?.[0]?.payments?.[0]?.data
              ?.authorization === "object" &&
            order.payment_collections?.[0]?.payments?.[0]?.data
              ?.authorization !== null &&
            "channel" in
              order.payment_collections[0].payments[0].data.authorization
              ? String(
                  (
                    order.payment_collections[0].payments[0].data
                      .authorization as { channel?: string }
                  ).channel
                ).toUpperCase()
              : "N/A"}
          </Badge>
        </div>
        <div className="">
          <Label className="">country_code </Label>

          <Badge>
            {" "}
            {typeof order.payment_collections?.[0]?.payments?.[0]?.data
              ?.authorization === "object" &&
            order.payment_collections?.[0]?.payments?.[0]?.data
              ?.authorization !== null &&
            "country_code" in
              order.payment_collections[0].payments[0].data.authorization
              ? String(
                  (
                    order.payment_collections[0].payments[0].data
                      .authorization as { country_code?: string }
                  ).country_code
                ).toUpperCase()
              : "N/A"}
          </Badge>
        </div>
        <div className="">
          <Label className="">Customer ID </Label>

          <Badge>
            {" "}
            {typeof order.payment_collections?.[0]?.payments?.[0]?.data
              ?.customerOperator === "object" &&
            order.payment_collections?.[0]?.payments?.[0]?.data
              ?.customerOperator !== null &&
            "customer_code" in
              order.payment_collections[0].payments[0].data.customerOperator
              ? String(
                  (
                    order.payment_collections[0].payments[0].data
                      .customerOperator as {
                      customer_code?: string;
                    }
                  ).customer_code
                ).toUpperCase()
              : "N/A"}
          </Badge>
        </div>
      </Container>
      <Container className="mb-4 flex flex-col gap-4">
        <Heading level="h2">Mots pour le livreur </Heading>
        <Text>
          {order.metadata && order.metadata.message
            ? String(order.metadata.message)
            : "Aucun mot pour le livreur"}
        </Text>
      </Container>
    </>
  );
};

export const config = defineWidgetConfig({
  zone: "order.details.side.after",
});

export default OrderDetailsInfoWidget;
