"use client";

import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { useEffect, useState } from "react";

export default function Header() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <header className="w-full p-6 flex justify-between items-center bg-black border-b border-zinc-800">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center font-bold text-black">
          G
        </div>
        <h1 className="text-xl font-bold tracking-tighter text-white">GOOSE MARKET</h1>
      </div>
      
      <div className="wallet-adapter-button-trigger">
        {/* Only render the button once the client is ready */}
        {mounted && (
          <WalletMultiButton style={{ backgroundColor: '#eab308', color: 'black', fontWeight: 'bold' }} />
        )}
      </div>
    </header>
  );
}
