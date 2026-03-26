import { NextRequest, NextResponse } from 'next/server';
import { Connection, PublicKey, Transaction } from '@solana/web3.js';
import { PumpAgent } from '@pump-fun/agent-payments-sdk';

const GOOSE_MINT = new PublicKey("9k8oayPeYViS34cW5EGkcQCooWzLN39DpxuS2aNepump");
const RPC_URL = process.env.NEXT_PUBLIC_SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com";

export async function POST(req: NextRequest) {
    try {
        const { userWallet } = await req.json();
        const connection = new Connection(RPC_URL, "confirmed");

        const feeInLamports = 100_000_000; 
        const agent = new PumpAgent(GOOSE_MINT, "mainnet", connection);

        const memo = String(Math.floor(Math.random() * 1e12));
        const startTime = String(Math.floor(Date.now() / 1000));
        const endTime = String(Math.floor(Date.now() / 1000) + 3600);

        const instructions = await agent.buildAcceptPaymentInstructions({
            user: new PublicKey(userWallet),
            currencyMint: new PublicKey("So11111111111111111111111111111111111111112"),
            amount: feeInLamports.toString(),
            memo,
            startTime,
            endTime
        });

        const transaction = new Transaction().add(...instructions);
        const { blockhash } = await connection.getLatestBlockhash();
        transaction.recentBlockhash = blockhash;
        transaction.feePayer = new PublicKey(userWallet);

        const serializedTransaction = transaction.serialize({
            requireAllSignatures: false,
            verifySignatures: false,
        }).toString('base64');

        return NextResponse.json({ transaction: serializedTransaction });
    } catch (error: any) {
        console.error("API Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
