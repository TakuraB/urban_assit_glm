import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { PaymentStatus } from "@prisma/client"
import Stripe from "stripe"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-12-18.acacia",
})

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!

export async function POST(req: NextRequest) {
  try {
    const body = await req.text()
    const signature = req.headers.get("stripe-signature")!

    let event: Stripe.Event

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
    } catch (err) {
      console.error("Webhook signature verification failed:", err)
      return NextResponse.json(
        { error: "Invalid signature" },
        { status: 400 }
      )
    }

    // Handle the event
    switch (event.type) {
      case "payment_intent.succeeded":
        const paymentIntent = event.data.object as Stripe.PaymentIntent
        await handlePaymentSuccess(paymentIntent)
        break
      case "payment_intent.payment_failed":
        const failedPayment = event.data.object as Stripe.PaymentIntent
        await handlePaymentFailure(failedPayment)
        break
      case "charge.refunded":
        const charge = event.data.object as Stripe.Charge
        await handleRefund(charge)
        break
      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error("Webhook error:", error)
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 }
    )
  }
}

async function handlePaymentSuccess(paymentIntent: Stripe.PaymentIntent) {
  try {
    // Update payment record
    const payment = await db.payment.update({
      where: { stripePaymentIntentId: paymentIntent.id },
      data: {
        status: PaymentStatus.COMPLETED,
        stripeChargeId: paymentIntent.latest_charge as string,
      },
    })

    // Update booking status
    await db.booking.update({
      where: { id: payment.bookingId },
      data: { status: "PAID" },
    })

    // TODO: Send notifications to user and runner
    console.log(`Payment successful for booking ${payment.bookingId}`)
  } catch (error) {
    console.error("Error handling payment success:", error)
  }
}

async function handlePaymentFailure(paymentIntent: Stripe.PaymentIntent) {
  try {
    // Update payment record
    await db.payment.update({
      where: { stripePaymentIntentId: paymentIntent.id },
      data: {
        status: PaymentStatus.FAILED,
        failureReason: paymentIntent.last_payment_error?.message || "Unknown error",
      },
    })

    console.log(`Payment failed for intent ${paymentIntent.id}`)
  } catch (error) {
    console.error("Error handling payment failure:", error)
  }
}

async function handleRefund(charge: Stripe.Charge) {
  try {
    // Find payment by charge ID
    const payment = await db.payment.findFirst({
      where: { stripeChargeId: charge.id },
    })

    if (payment) {
      // Update payment record
      await db.payment.update({
        where: { id: payment.id },
        data: {
          status: PaymentStatus.REFUNDED,
          refundAmount: (charge.amount_refunded || 0) / 100, // Convert from cents
          refundId: charge.refunds?.data[0]?.id,
        },
      })

      // Update booking status
      await db.booking.update({
        where: { id: payment.bookingId },
        data: { status: "CANCELLED" },
      })

      console.log(`Refund processed for payment ${payment.id}`)
    }
  } catch (error) {
    console.error("Error handling refund:", error)
  }
}