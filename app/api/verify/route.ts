import { NextRequest, NextResponse } from 'next/server';
import { Connection, PublicKey } from '@solana/web3.js';
import { PumpAgent } from '@pump-fun/agent-payments-sdk';
import { randomBytes } from 'crypto';

const GOOSE_MINT = new PublicKey("9k8oayPeYViS34cW5EGkcQCooWzLN39DpxuS2aNepump");
const RPC_URL = process.env.NEXT_PUBLIC_SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com";

export async function POST(req: NextRequest) {
    try {
        const { signature, memo, startTime, endTime, feeAmount, userWallet } = await req.json();
        const connection = new Connection(RPC_URL, "confirmed");
        
        // 1. Initialize the Agent to verify the invoice
        const agent = new PumpAgent(GOOSE_MINT, "mainnet", connection);

        // 2. Perform the On-Chain Verification
        // This checks if the Invoice PDA exists and is marked as 'Paid'
        const isPaid = await agent.validateInvoicePayment({
            user: new PublicKey(userWallet),
            amount: feeAmount.toString(),
            memo,
            startTime,
            endTime
        });

        if (!isPaid) {
            return NextResponse.json({ success: false, error: "Payment not verified on-chain." }, { status: 402 });
        }

        // 3. Generate the "Perma Spot" (0 - 1000)
        // We use CSPRNG (Cryptographically Secure Pseudo-Random Number Generator)
        const randomBuffer = randomBytes(4);
        const priorityNumber = randomBuffer.readUInt32BE(0) % 1001;

        // 4. Return the result
        // In a real app, you would save this to your database (Prisma/Postgres) here.
        return NextResponse.json({ 
            success: true, 
            priorityNumber,
            wallet: userWallet,
            signature 
        });

    } catch (err: any) {
        console.error("Verification Error:", err);
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}
