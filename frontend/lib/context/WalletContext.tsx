'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { ethers } from 'ethers';

type WalletContextType = {
  address: string | null;
  connect: () => Promise<void>;
  disconnect: () => void;
  provider: ethers.BrowserProvider | null;
  signer: ethers.JsonRpcSigner | null;
  isConnecting: boolean;
};

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);
  const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null);
  const [signer, setSigner] = useState<ethers.JsonRpcSigner | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);

  // Auto-connect if already authorized
  useEffect(() => {
    if (typeof window !== 'undefined' && window.ethereum) {
        const p = new ethers.BrowserProvider(window.ethereum);
        setProvider(p);
        
        p.listAccounts().then(accounts => {
            if (accounts.length > 0) {
                setAddress(accounts[0].address);
                p.getSigner().then(setSigner);
            }
        });

        // Listen for changes
        window.ethereum.on('accountsChanged', (accounts: string[]) => {
            if (accounts.length > 0) {
                setAddress(accounts[0]);
                p.getSigner().then(setSigner);
            } else {
                setAddress(null);
                setSigner(null);
            }
        });
    }
  }, []);

  const connect = async () => {
    if (!provider) return;
    setIsConnecting(true);
    try {
        const accounts = await provider.send("eth_requestAccounts", []);
        if (accounts.length > 0) {
            setAddress(accounts[0]);
            const s = await provider.getSigner();
            setSigner(s);
        }
    } catch (e) {
        console.error("Connection failed", e);
    }
    setIsConnecting(false);
  };

  const disconnect = () => {
    setAddress(null);
    setSigner(null);
  };

  return (
    <WalletContext.Provider value={{ address, connect, disconnect, provider, signer, isConnecting }}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
}
