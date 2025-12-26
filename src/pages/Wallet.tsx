import { useRef, useState } from "react";
import { Button } from "../components/ui/button";
import { Keypair } from "@solana/web3.js";
import { generateMnemonic, mnemonicToSeedSync } from "bip39";
import { derivePath } from "ed25519-hd-key";
import bs58 from "bs58";
import nacl from "tweetnacl";

type SolanaWallet = {
  accountIndex: number;
  publicKey: string;
  privateKey: string;
};

type Wallet = {
  pathType: string,
  accountIndex: number
}

export function Wallet() {
  const [mnemonic, setMnemonic] = useState<string>('')
  const [publicKey, setPublicKey] = useState<string>('')
  const [privateKey, setPrivateKey] = useState<string>('')
  const [words, setWords] = useState<string[]>([])
  const [pathTypes, setPathTypes] = useState<string[]>([]);
  const pathName: { [key: string]: string } = {
    '501': 'solana',
    '60': 'ethereum'
  }
  const mnemonicInputRef = useRef<HTMLInputElement | null>(null)
  const [accountIndex, setAccountIndex] = useState<number>(0)
  const [wallets, setWallets] = useState<SolanaWallet[]>([])
  const [mnemonicInput, setMnemonicInput] = useState<string>('')

  function generateWalletFromMnemonic(
    mnemonic: string,
    pathType: string,
    accountIndex: number
  ){

    try{
      const seed = mnemonicToSeedSync(mnemonic);
      const path = `m/44'/${pathType}'/0'/${accountIndex}'`;
      const derivedSeed = derivePath(path, seed.toString()).key;

      if(pathTypes[0] == '501'){
        const { secretKey } = nacl.sign.keyPair.fromSeed(derivedSeed)
        const publicKey = Keypair.fromSecretKey(secretKey).publicKey.toBase58();
        
        setMnemonicInput(mnemonic);

        const wallet = {
          accountIndex,
          publicKey,
          privateKey: bs58.encode(secretKey)
        }

        setWallets((prev) => [...prev, wallet])
      }
    }
    catch{
      console.log('error in generateWalletFromMnemonic')
    }
 
  }


  function addWallet(){
    let mnemonic = mnemonicInput;

    if(mnemonic){
      generateWalletFromMnemonic(mnemonic, pathTypes[0], wallets.length)
      return;
    }else{
      mnemonic = generateMnemonic(128);
    }

    const words = mnemonic.split(' ');
    setWords(words);
    
    generateWalletFromMnemonic(mnemonic, pathTypes[0], wallets.length);

    localStorage.setItem('mnemonics', JSON.stringify(words))
  }
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
    <div className="w-full max-w-md rounded-2xl bg-white shadow-lg border p-6">
    {pathTypes.length === 0 ? (
      <>
        <h1 className="text-3xl font-bold text-gray-900">
          Multi-Chain Wallet
        </h1>

        <p className="mt-2 text-gray-600">
          Choose a blockchain to get started. You can create and manage wallets
          securely.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-4">
          <Button
            className="h-12 text-base font-semibold"
            onClick={() => setPathTypes(["501"])}
          >
            🟣 Solana
          </Button>

          <Button
            className="h-12 text-base font-semibold"
            variant="outline"
            onClick={() => setPathTypes(["60"])}
          >
            🔵 Ethereum
          </Button>
        </div>
      </>
    ) : (
      <>
        <h2 className="text-2xl font-semibold text-gray-900">
          Create your wallet
        </h2>

        <p className="mt-2 text-sm text-gray-600">
          Enter an existing mnemonic or leave it empty to generate a new one.
        </p>

        <input
          ref={mnemonicInputRef}
          placeholder="Enter mnemonic (optional)"
          className="mt-4 w-full rounded-lg border px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-black/80"
        />

        <Button
          className="mt-5 w-full h-11 text-base font-medium"
          onClick={addWallet}
        >
          Generate Wallet
        </Button>

        {
          wallets.map((x, i) =>(
            <div className="flex flex-col gap-2" key={i}>
              <span>{x.accountIndex}</span>
              <span>{x.publicKey}</span>
              <span>{x.privateKey}</span>
            </div>
          ))
        }

      </>
    )}
  </div>
</div>

  );
}
