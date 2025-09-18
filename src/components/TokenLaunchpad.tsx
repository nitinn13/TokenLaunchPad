
import { createInitializeMint2Instruction, createMint, getMinimumBalanceForRentExemptMint, MINT_SIZE } from "@solana/spl-token";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { Keypair, PublicKey, SystemProgram, Transaction } from "@solana/web3.js";
import { useState } from "react";

export function TokenLaunchpad() {
  const [name, setName] = useState("");
  const [symbol, setSymbol] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [supply, setSupply] = useState("");

  const programId = new PublicKey('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA');

  const wallet = useWallet();
  const { connection } = useConnection()

  const handleCreate = async () => {
    try {
      const lamports = await getMinimumBalanceForRentExemptMint(connection);
      const keypair = Keypair.generate();
      if (!wallet.publicKey) {
        throw new Error("Wallet not connected");
      }


      const transaction = new Transaction().add(
        SystemProgram.createAccount({
          fromPubkey: wallet.publicKey,
          newAccountPubkey: keypair.publicKey,
          space: MINT_SIZE,
          lamports,
          programId,
        }),
        createInitializeMint2Instruction(keypair.publicKey, 6, wallet.publicKey, wallet.publicKey, programId)

      );

      const recentBlockhash = (await connection.getRecentBlockhash()).blockhash;
      transaction.recentBlockhash = recentBlockhash;
      transaction.feePayer = wallet.publicKey;

      transaction.partialSign(keypair);

      let res = await wallet.sendTransaction(transaction, connection);
      console.log(res);

    }
    catch (e) {
      console.log(e)
    }
  };

  return (
    <div className="h-screen flex flex-col items-center justify-center bg-gray-50">
      <h1 className="text-3xl font-bold mb-6">Solana Token Launchpad</h1>

      <input
        type="text"
        placeholder="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="w-80 px-4 py-2 mb-3 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />

      <input
        type="text"
        placeholder="Symbol"
        value={symbol}
        onChange={(e) => setSymbol(e.target.value)}
        className="w-80 px-4 py-2 mb-3 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />

      <input
        type="text"
        placeholder="Image URL"
        value={imageUrl}
        onChange={(e) => setImageUrl(e.target.value)}
        className="w-80 px-4 py-2 mb-3 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />

      <input
        type="number"
        placeholder="Initial Supply"
        value={supply}
        onChange={(e) => setSupply(e.target.value)}
        className="w-80 px-4 py-2 mb-5 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />

      <button
        onClick={handleCreate}
        className="w-80 bg-indigo-600 text-white py-2 rounded-lg font-semibold hover:bg-indigo-700 transition"
      >
        Create a Token
      </button>
    </div>
  );
}

