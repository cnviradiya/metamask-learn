"use client";

import { useEffect, useState } from "react";
import { ethers } from "ethers";

export default function Home() {
  const [account, setAccount] = useState<string | null>(null);
  const [balance, setBalance] = useState<string | null>(null);
  const [network, setNetwork] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Connect Wallet
  const connectWallet = async () => {
    try {
      if (!window.ethereum) {
        setError("MetaMask is not installed");
        return;
      }

      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send("eth_requestAccounts", []);
      const networkInfo = await provider.getNetwork();
      const balanceWei = await provider.getBalance(accounts[0]);

      setAccount(accounts[0]);
      setNetwork(networkInfo.name);
      setBalance(ethers.formatEther(balanceWei));
      setError(null);

      // Listen for account/network changes
      window.ethereum.on("accountsChanged", handleAccountsChanged);
      window.ethereum.on("chainChanged", handleChainChanged);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(err.message);
    }
  };

  // Disconnect Wallet
  const disconnectWallet = () => {
    setAccount(null);
    setBalance(null);
    setNetwork(null);
    setError(null);
  };

  // Handle account switch
  const handleAccountsChanged = async (accounts: string[]) => {
    if (accounts.length === 0) {
      disconnectWallet();
    } else {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const balanceWei = await provider.getBalance(accounts[0]);
      setAccount(accounts[0]);
      setBalance(ethers.formatEther(balanceWei));
    }
  };

  // Handle network change (e.g., Ethereum → Polygon)
  const handleChainChanged = () => {
    // Reload page to reset state cleanly
    window.location.reload();
  };

  // Auto-detect if already connected
  useEffect(() => {
    const checkConnection = async () => {
      if (window.ethereum) {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const accounts = await provider.listAccounts();
        if (accounts.length > 0) {
          const networkInfo = await provider.getNetwork();
          const balanceWei = await provider.getBalance(accounts[0].address);
          setAccount(accounts[0].address);
          setNetwork(networkInfo.name);
          setBalance(ethers.formatEther(balanceWei));
        }
      }
    };
    checkConnection();
  }, []);

  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-6">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-6 text-center">
        <h1 className="text-2xl font-bold mb-4">🔗 MetaMask Wallet Connect</h1>

        {!account ? (
          <button
            onClick={connectWallet}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            Connect Wallet
          </button>
        ) : (
          <div className="space-y-3">
            <p className="text-gray-800">
              Connected:{" "}
              <span className="font-mono text-sm">{account}</span>
            </p>
            {network && (
              <p className="text-gray-600">
                Network: <span className="font-semibold">{network}</span>
              </p>
            )}
            {balance && (
              <p className="text-gray-600">
                💰 Balance:{" "}
                <span className="font-semibold">{parseFloat(balance).toFixed(4)} ETH</span>
              </p>
            )}
            <button
              onClick={disconnectWallet}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
            >
              Disconnect
            </button>
          </div>
        )}

        {error && (
          <p className="mt-4 text-red-600 font-medium">
            {error}
          </p>
        )}
      </div>
    </main>
  );
}
