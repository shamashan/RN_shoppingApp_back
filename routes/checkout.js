import { Router } from "express";
import stripeClient from "../lib/stripe.js";

const router = Router();

router.post("/checkout", async (req, res) => {
  const { email, price } = await req.body;

  if (typeof price !== "number" || isNaN(price) || price <= 0) {
    return res
      .status(400)
      .send({ success: false, message: "Price is invalid!" });
  }
  const amountInCents = Math.round(price * 100);
  try {
    const customer = await stripeClient.customers.create();
    const ephemeralKey = await stripeClient.ephemeralKeys.create(
      {
        customer: customer.id,
      },
      {
        apiVersion: "2025-11-17.clover",
      }
    );
    const paymentIntent = await stripeClient.paymentIntents.create({
      amount: amountInCents,
      currency: "USD",
      customer: customer.id,
      automatic_payment_methods: {
        enabled: true,
      },
      receipt_email: email,
      description: "Payment for " + email,
      metadata: {
        email,
        amountInCents,
      },
    });
    return res.status(200).send({
      success: true,
      message: "Payment successful",
      paymentIntent: paymentIntent.client_secret,
      ephemeralKey: ephemeralKey.secret,
      customer: customer.id,
    });
  } catch (error) {
    console.log("Error: ", error);
    return res.status(500).send({
      success: false,
      message: "Something went wrong",
    });
  }
});

export default router;
