import { Connection, Keypair, Transaction, PublicKey } from '@solana/web3.js';
import bs58 from 'bs58';

async function autoBuy() {
  const connection = new Connection("https://api.mainnet-beta.solana.com", "confirmed");
  
  // Load your burner wallet (Move First - don't get drained)
  const secretKey = bs58.decode("YOUR_PRIVATE_KEY_HERE");
  const payer = Keypair.fromSecretKey(secretKey);

  // Call your own API to get the transaction
  const response = await fetch('http://localhost:3000/api/priority', {
    method: 'POST',
    body: JSON.stringify({ userWallet: payer.publicKey.toString() })
  });

  const { transaction: serializedTx } = await response.json();
  const transaction = Transaction.from(Buffer.from(serializedTx, 'base64'));

  // Automate the signing (No popup needed)
  const signature = await connection.sendTransaction(transaction, [payer]);
  console.log(`Automated Signature: ${signature}`);
}

autoBuy();

