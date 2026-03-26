import Header from "@/components/Header";
import PriorityAccessCard from "@/components/PriorityAccessCard";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center bg-black">
      {/* Fixed Header with Wallet Connect */}
      <Header />

      <div className="flex-1 flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full">
          {/* Branding Section */}
          <h1 className="text-5xl font-black text-center text-yellow-500 mb-2 italic tracking-tighter">
            GOOSE MARKET
          </h1>
          
          <h2 className="text-2xl font-bold text-center mb-2 text-white uppercase tracking-widest">
            PRIORITY <span className="text-yellow-500">ACCESS</span>
          </h2>
          
          <p className="text-zinc-500 text-center mb-8 text-sm font-mono">
            Secure your spot in the ecosystem. Perma-access enabled.
          </p>

          {/* Functional Component */}
          <PriorityAccessCard />
        </div>
      </div>
    </main>
  );
}
