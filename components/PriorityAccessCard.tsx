"use client";

import { Buffer } from 'buffer';
import { useState } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { Transaction, PublicKey } from '@solana/web3.js';

export default function PriorityAccessCard() {
  const { connection } = useConnection();
  const { publicKey, sendTransaction } = useWallet();
  const [status, setStatus] = useState<string>('idle'); // idle, loading, signing, verifying, success
  const [prioNumber, setPrioNumber] = useState<number | null>(null);

  const handleJoinQueue = async () => {
    if (!publicKey) return alert("Please connect your wallet first!");

    try {
      setStatus('loading');

      // 1. Request the unsigned transaction from your Next.js API
      const response = await fetch('/api/priority', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userWallet: publicKey.toBase58() }),
      });
      const { transaction: serializedTx, error } = await response.json();
      
      // 2. Sign and Send the transaction
      setStatus('signing');
      const transaction = Transaction.from(Buffer.from(serializedTx, 'base64'));
      const signature = await sendTransaction(transaction, connection);

      // 3. Confirm the transaction on-chain
      setStatus('verifying');
      await connection.confirmTransaction(signature, 'confirmed');

      // 4. Send signature back to backend to trigger the RNG Skill
      const verifyRes = await fetch('/api/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          signature, 
          memo, 
          startTime, 
          endTime, 
          feeAmount,
          userWallet: publicKey.toBase58() 
        }),
      });

      const result = await verifyRes.json();
      if (result.success) {
        setPrioNumber(result.priorityNumber);
        setStatus('success');
      }

    } catch (error) {
      console.error("Access failed:", error);
      setStatus('idle');
      alert("Transaction failed or was cancelled.");
    }
  };

  return (
    <div className="p-6 border rounded-xl bg-gray-900 text-white shadow-2xl">
      <h2 className="text-2xl font-bold mb-2">GOOSE Priority Access</h2>
      <p className="text-gray-400 mb-6">Secure your perma-spot in the bonding curve queue.</p>

      {status === 'success' ? (
        <div className="text-center p-4 bg-green-900/30 border border-green-500 rounded">
          <p className="text-sm uppercase tracking-widest text-green-400">Your Priority Number</p>
          <h3 className="text-6xl font-black text-white">{prioNumber}</h3>
          <p className="mt-2 text-xs text-green-300">Spot permanently assigned to your wallet.</p>
        </div>
      ) : (
        <button
          onClick={handleJoinQueue}
          disabled={status !== 'idle'}
          className={`w-full py-4 rounded-lg font-bold transition-all ${
            status === 'idle' ? 'bg-yellow-500 hover:bg-yellow-400 text-black' : 'bg-gray-700 text-gray-400 cursor-not-allowed'
          }`}
        >
          {status === 'idle' && 'SECURE PERMA SPOT'}
          {status === 'loading' && 'CALCULATING VOLUME...'}
          {status === 'signing' && 'CHECK WALLET TO SIGN...'}
          {status === 'verifying' && 'VERIFYING ON SOLANA...'}
        </button>
      )}
    </div>
  );
}
