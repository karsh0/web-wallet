import { useRef, useState } from "react";
import { Button } from "../components/ui/button";
import { Keypair } from "@solana/web3.js";
import { generateMnemonic, mnemonicToSeedSync } from "bip39";
import { derivePath } from "ed25519-hd-key";
import bs58 from "bs58";
import nacl from "tweetnacl";
import { ethers } from "ethers";
import { HDNodeWallet } from "ethers";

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
  const [words, setWords] = useState<string[]>([])
  const [pathTypes, setPathTypes] = useState<string[]>([]);
  const pathName: { [key: string]: string } = {
    '501': 'solana',
    '60': 'ethereum'
  }
  const [wallets, setWallets] = useState<SolanaWallet[]>([])
  const [mnemonicInput, setMnemonicInput] = useState<string>('')


  function generateWalletFromMnemonic(
    mnemonic: string,
    pathType: string,
    accountIndex: number
  ) {

    try {
      const seed = mnemonicToSeedSync(mnemonic);
      const path = `m/44'/${pathType}'/0'/${accountIndex}'`;
      const derivedSeed = derivePath(path, seed.toString()).key;
      const { secretKey } = nacl.sign.keyPair.fromSeed(derivedSeed)

      if (pathType == '501') {
        const publicKey = Keypair.fromSecretKey(secretKey).publicKey.toBase58();

        setMnemonicInput(mnemonic);

        const wallet = {
          accountIndex,
          publicKey,
          privateKey: bs58.encode(secretKey)
        }

        setWallets((prev) => [...prev, wallet])
      } else if (pathType == '60') {
        const derivationPath = `m/44'/${pathType}'/${accountIndex}'/0'`;
        const hdNode = HDNodeWallet.fromSeed(seed);

        const child = hdNode.derivePath(derivationPath);
        const privateKey = child.privateKey;
        const wallet = new ethers.Wallet(privateKey);
        setMnemonicInput(mnemonic);

        const walletEncoded = {
          accountIndex,
          publicKey: wallet.address,
          privateKey
        }

        setWallets((prev) => [...prev, walletEncoded])
      }
    }
    catch (e) {
      console.log('error in generateWalletFromMnemonic', e)
    }

  }


  function addWallet() {
    let mnemonic = mnemonicInput.trim();

    if (mnemonic) {
      generateWalletFromMnemonic(mnemonic, pathTypes[0], wallets.length)
      const words = mnemonic.split(' ');
      setWords(words);
      return;
    } else {
      mnemonic = generateMnemonic(128);
    }
    const words = mnemonic.split(' ');
    setWords(words);
    generateWalletFromMnemonic(mnemonic, pathTypes[0], wallets.length);

    localStorage.setItem('mnemonics', JSON.stringify(words))
  }
  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-black via-zinc-900 to-black text-white">
      <div className="flex items-center justify-between px-8 py-6 border-b border-white/10">
        <h1 className="text-2xl font-semibold tracking-wide">
          Web3 Wallet
        </h1>
        <span className="text-sm text-white/60">
          {pathTypes[0] ? pathName[pathTypes[0]]?.toUpperCase() : "No chain selected"}
        </span>
      </div>

      <div className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-2xl rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 shadow-2xl p-8">

          {pathTypes.length === 0 ? (
            <>
              <h2 className="text-3xl font-bold">
                Create a Multi-Chain Wallet
              </h2>

              <p className="mt-3 text-white/60">
                Choose a blockchain to generate your first wallet.
              </p>

              <div className="mt-8 grid grid-cols-2 gap-6">
                <button
                  onClick={() => setPathTypes(["501"])}
                  className="group rounded-xl border border-purple-500/30 bg-purple-500/10 hover:bg-purple-500/20 transition p-6"
                >
                  <div className="text-2xl">🟣</div>
                  <div className="mt-3 font-semibold">Solana</div>
                  <div className="text-sm text-white/60">Fast · Low fees</div>
                </button>

                <button
                  onClick={() => setPathTypes(["60"])}
                  className="group rounded-xl border border-blue-500/30 bg-blue-500/10 hover:bg-blue-500/20 transition p-6"
                >
                  <div className="text-2xl">🔵</div>
                  <div className="mt-3 font-semibold">Ethereum</div>
                  <div className="text-sm text-white/60">Secure · EVM</div>
                </button>
              </div>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-semibold">
                Generate Wallet
              </h2>

              <p className="mt-2 text-sm text-white/60">
                Paste an existing mnemonic or leave empty to generate a new one.
              </p>

              <input
                value={mnemonicInput}
                onChange={(e) => setMnemonicInput(e.target.value)}
                placeholder="Enter mnemonic (optional)"
                className="mt-6 w-full rounded-xl bg-black/40 border border-white/10 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
              />

              <Button
                className="mt-6 w-full h-12 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-base font-medium"
                onClick={addWallet}
              >
                {wallets.length > 0 ? 'Add Wallet' : 'Generate Wallet'}
              </Button>

              {wallets.length > 0 && (
                <div className="mt-10 space-y-6">
                  <h3 className="text-lg font-semibold text-white/80">
                    Your Secret Phrase
                  </h3>

                  <div className="mt-6 rounded-2xl bg-black/60 border border-white/10 p-4">
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {words.map((word, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-2 rounded-lg bg-white/5 border border-white/10 px-3 py-2"
                        >
                          <span className="text-xs text-white/40 font-mono">
                            {i + 1}.
                          </span>
                          <span className="text-sm font-medium tracking-wide">
                            {word}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-white/80">
                    Your Wallets
                  </h3>

                  {wallets.map((x, i) => (
                    <div
                      key={i}
                      className="rounded-xl bg-black/50 border border-white/10 p-4 space-y-2"
                    >
                      <div className="flex justify-between text-sm text-white/60">
                        <span>Account #{x.accountIndex}</span>
                      </div>

                      <div className="font-mono text-sm break-all">
                        <span className="text-white/40">Public Key:</span>
                        <div>{x.publicKey}</div>
                      </div>

                      <div className="font-mono text-sm break-all text-red-400">
                        <span className="text-white/40">Private Key:</span>
                        <div>{x.privateKey}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <p className="mt-6 text-xs text-red-400">
                ⚠️ Never share your mnemonic or private key. Anyone with it can steal your funds.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );

}
