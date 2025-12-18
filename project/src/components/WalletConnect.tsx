import React from 'react';
import { Wallet } from 'lucide-react';
import { connectWallet } from '../utils/web3';

interface WalletConnectProps {
  onConnect: (address: string) => void;
}

export const WalletConnect: React.FC<WalletConnectProps> = ({ onConnect }) => {
  const handleConnect = async () => {
    try {
      const { signer } = await connectWallet();
      const address = await signer.getAddress();
      onConnect(address);
    } catch (error) {
      console.error("Error connecting wallet:", error);
    }
  };

  return (
    <button
      onClick={handleConnect}
      className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
    >
      <Wallet size={20} />
      Connect Wallet
    </button>
  );
};