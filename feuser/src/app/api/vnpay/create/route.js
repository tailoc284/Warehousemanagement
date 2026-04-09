import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const { amount, info } = await req.json();

    if (!amount || amount <= 0) {
      return NextResponse.json({ message: "Amount is required" }, { status: 400 });
    }

    const now = new Date();
    const txnRef = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}${Math.floor(Math.random() * 1000)}`;

    // Create a mock URL instead of the real sandbox, so we can control the demo completely!
    const mockUrl = new URL("http://localhost:3001/vnpay-mock");
    mockUrl.searchParams.set("vnp_Amount", amount.toString());
    mockUrl.searchParams.set("vnp_TxnRef", txnRef);
    mockUrl.searchParams.set("email", info?.email || "");

    return NextResponse.json({
      url: mockUrl.toString(),
      amount,
      txnRef
    });
  } catch (err) {
    console.error("❌ Create payment error:", err);
    return NextResponse.json({ message: "Create VNPay URL failed" }, { status: 500 });
  }
}
