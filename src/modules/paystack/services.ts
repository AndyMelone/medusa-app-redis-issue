import {
  AuthorizePaymentInput,
  AuthorizePaymentOutput,
  CancelPaymentInput,
  CancelPaymentOutput,
  CapturePaymentInput,
  CapturePaymentOutput,
  DeletePaymentInput,
  DeletePaymentOutput,
  GetPaymentStatusInput,
  GetPaymentStatusOutput,
  InitiatePaymentInput,
  InitiatePaymentOutput,
  Logger,
  ProviderWebhookPayload,
  RefundPaymentInput,
  RefundPaymentOutput,
  RetrievePaymentInput,
  RetrievePaymentOutput,
  UpdatePaymentInput,
  UpdatePaymentOutput,
  WebhookActionResult,
} from "@medusajs/framework/types";
import {
  AbstractPaymentProvider,
  PaymentSessionStatus,
} from "@medusajs/framework/utils";
import axios from "axios";
import { sentmessageToAdmin } from "../../utils/CustomerOrderConfirmation";
import { formatDisplayId } from "../../utils/formatDisplayId";

type Options = {
  api_key: string;
  paymentApiUrl: string;
  currency: string;
};

type InjectedDependencies = {
  logger: Logger;
};

class PaystackPaymentProcessor extends AbstractPaymentProvider {
  static identifier = "paystack";

  protected logger_: Logger;
  protected options_: Options;
  protected client: any;

  constructor(container: InjectedDependencies, options: Options) {
    super(container, options);

    this.logger_ = container.logger;
    this.options_ = options;

    this.client = {
      apiKey: options.api_key,
      paymentApiUrl: options.paymentApiUrl,
      currency: options.currency,
    };
  }

  async initiatePayment(
    input: InitiatePaymentInput
  ): Promise<InitiatePaymentOutput> {
    const {
      amount,
      currency_code,
      context: customerDetails,
      data: datas,
    } = input;
    if (!Number(amount) || Number(amount) <= 0) {
      return Promise.reject({
        status: PaymentSessionStatus.REQUIRES_MORE,
        extras: {
          amount,
          currency_code,
          customerDetails,
          datas,
        },
        message: "Amount must be a positive number.",
      });
    }

    const rates: Record<"XOF" | "EUR" | "USD", number> = {
      XOF: 1,
      EUR: 0.00152449,
      USD: 0.001799,
    };

    let finalAmount = Number(amount);
    let currency = currency_code.toUpperCase();

    if (currency !== "XOF") {
      const rate = rates[currency as keyof typeof rates];

      if (!rate) {
        return Promise.reject({
          status: PaymentSessionStatus.REQUIRES_MORE,
          message: `Unsupported currency: ${currency}`,
        });
      }

      finalAmount = Number((finalAmount / rate).toFixed(0));
      currency = "XOF";
    }

    try {
      const { data, status } = await axios.post(
        `${this.options_.paymentApiUrl}/transaction/initialize`,
        {
          amount: finalAmount * 100,
          currency: "XOF",
          email: datas?.email,
          metadata: {
            customer_id: customerDetails?.customer?.id,
          },
        },
        {
          headers: {
            Authorization: `Bearer ${this.client.apiKey}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!status) {
        return Promise.reject({
          status: PaymentSessionStatus.ERROR,
          message: "Failed to initiate payment with Paystack",
        });
      }
      return Promise.resolve({
        id: "1",
        status: PaymentSessionStatus.PENDING,
        data: {
          access_code: data.data.access_code,
          authorization_url: data.data.authorization_url,
          reference: data.data.reference,
          customerDetails: {
            email: datas?.email,
            firstName: datas?.first_name || "",
            lastName: datas?.last_name || "",
          },
          orderId: datas?.order,
        },
      });
    } catch (error) {
      console.error("Error initiating payment with Paystack:", error);
      return Promise.reject(new Error("Failed to initiate payment."));
    }
  }

  async authorizePayment(
    input: AuthorizePaymentInput
  ): Promise<AuthorizePaymentOutput> {
    if (!input.data?.reference) {
      return Promise.reject({
        status: PaymentSessionStatus.REQUIRES_MORE,
        message: "Payment reference is required to authorize payment.",
      });
    }

    try {
      const { data, status } = await axios.get(
        `${this.options_.paymentApiUrl}/transaction/verify/${input.data.reference}`,
        {
          headers: {
            Authorization: `Bearer ${this.client.apiKey}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!status) {
        return Promise.reject({
          status: PaymentSessionStatus.ERROR,
          message: "Failed to authorize payment.",
        });
      }

      const date = new Date();
      const formattedDate = `${date.getDate()}/${
        date.getMonth() + 1
      }/${date.getFullYear()}`;

      const msgToAdmin = await sentmessageToAdmin({
        orderId: formatDisplayId(formattedDate, 0) as string,
      });

      console.log("Payment authorized successfully:", data);
      return Promise.resolve({
        data: {
          id: data.data.id,
          status: data.data.status,
          reference: data.data.reference,
          amount: data.data.amount / 100,
          currency: data.data.currency,
          metadata: data.data.metadata || {},
          authorization: data.data.authorization || {},
          customerOperator: data.data.customer || {},
          customer: {
            id: data.data.metadata.customer_id,
            email: input.context?.customer?.email || "",
          },
        },
        status: PaymentSessionStatus.AUTHORIZED,
      });
    } catch (error) {
      console.error("Error authorizing payment:", error);
      return Promise.reject({
        status: PaymentSessionStatus.ERROR,
        message: "Failed to authorize payment.",
      });
    }
  }

  async deletePayment(input: DeletePaymentInput): Promise<DeletePaymentOutput> {
    const externalId = input.data?.id;

    console.log("DELETE PAYMENT INPUT", input);

    await this.client.cancelPayment(externalId);
    return {
      data: input.data,
    };
  }

  async getPaymentStatus(
    input: GetPaymentStatusInput
  ): Promise<GetPaymentStatusOutput> {
    if (!input.data?.reference) {
      return Promise.reject({
        status: PaymentSessionStatus.REQUIRES_MORE,
        message: "Payment reference is required to authorize payment.",
      });
    }

    try {
      const { data, status } = await axios.get(
        `${this.options_.paymentApiUrl}/transaction/verify/${input.data.reference}`,
        {
          headers: {
            Authorization: `Bearer ${this.client.apiKey}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!status) {
        return Promise.reject({
          status: PaymentSessionStatus.ERROR,
          message: "Failed to authorize payment.",
        });
      }

      if (data.data.status !== "success") {
        return Promise.resolve({
          data: {
            id: data.data.id,
            status: data.data.status,
          },
          status: PaymentSessionStatus.PENDING,
        });
      }

      if (data.data.status === "failed") {
        return Promise.resolve({
          data: {
            id: data.data.id,
            status: data.data.status,
          },
          status: PaymentSessionStatus.ERROR,
        });
      }

      return Promise.resolve({
        data: {
          id: data.data.id,
          status: data.data.status,
        },
        status: PaymentSessionStatus.AUTHORIZED,
      });
    } catch (error) {
      console.error("Error authorizing payment:", error);
      return Promise.reject({
        status: PaymentSessionStatus.ERROR,
        message: "Failed to authorize payment.",
      });
    }
  }

  async capturePayment(
    input: CapturePaymentInput
  ): Promise<CapturePaymentOutput> {
    const externalId = input.data?.id;
    console.log("CAPTURE PAYMENT INPUT", input);
    if (!externalId) {
      return Promise.reject({
        status: PaymentSessionStatus.REQUIRES_MORE,
        message: "Payment ID is required to capture payment.",
      });
    }
    const { data, status } = await this.getPaymentStatus(input);
    if (status !== PaymentSessionStatus.AUTHORIZED) {
      return Promise.reject({
        status: PaymentSessionStatus.ERROR,
        message: "Payment is not authorized.",
      });
    }

    return Promise.resolve({
      data: {
        id: externalId,
        status: PaymentSessionStatus.CAPTURED,
      },
    });
  }

  async cancelPayment(input: CancelPaymentInput): Promise<CancelPaymentOutput> {
    const externalId = input.data?.id;

    console.log("CANCEL PAYMENT INPUT", input);

    const paymentData = await this.client.cancelPayment(externalId);
    return { data: paymentData };
  }

  async refundPayment(input: RefundPaymentInput): Promise<RefundPaymentOutput> {
    const externalId = input.data?.id;

    console.log("REFUND PAYMENT INPUT", input);
    const newData = await this.client.refund(externalId, input.amount);

    return {
      data: input.data,
    };
  }

  async retrievePayment(
    input: RetrievePaymentInput
  ): Promise<RetrievePaymentOutput> {
    const externalId = input.data?.id;

    console.log("RETRIEVE PAYMENT INPUT", input);
    return await this.client.retrieve(externalId);
  }

  async updatePayment(input: UpdatePaymentInput): Promise<UpdatePaymentOutput> {
    const { amount, currency_code, context } = input;
    const externalId = input.data?.id;

    console.log("UPDATE PAYMENT INPUT", input);
    if (!context || !context.customer) {
      throw new Error("Context must include a valid customer.");
    }

    const response = await this.client.update(externalId, {
      amount,
      currency_code,
    });

    return response;
  }

  async getWebhookActionAndData(
    payload: ProviderWebhookPayload["payload"]
  ): Promise<WebhookActionResult> {
    const { data, rawData, headers } = payload;
    console.log("WEBHOOK PAYLOAD", data);

    try {
      const secret =
        process.env.ISPROD === "true"
          ? process.env.PAYSTACK_SECRET_KEY_PROD
          : process.env.PAYSTACK_SECRET_KEY_TEST;
      const signature = headers["x-paystack-signature"];
      const crypto = require("crypto");
      const hash = crypto
        .createHmac("sha512", secret)
        .update(JSON.stringify(rawData))
        .digest("hex");

      if (hash !== signature) {
        console.error("Invalid Paystack webhook signature");
        return {
          action: "failed",
        };
      }

      switch (data.event) {
        case "charge.success":
          return {
            action: "captured",
          };
        case "authorization.success":
          return {
            action: "authorized",
          };
        default:
          return {
            action: "not_supported",
          };
      }
    } catch (e) {
      console.error("Error processing Paystack webhook:", e);
      return {
        action: "failed",
      };
    }
  }
}

export default PaystackPaymentProcessor;
