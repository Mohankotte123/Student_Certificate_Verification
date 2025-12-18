import React, { useState } from "react";
import { Search } from "lucide-react";
import { getContract } from "../utils/web3";
import { ethers } from "ethers";

interface VerificationFormProps {
  onVerify: (hash: string) => Promise<boolean>;
}

export const VerificationForm: React.FC<VerificationFormProps> = ({ onVerify }) => {
  const [hash, setHash] = useState("");
  const [loading, setLoading] = useState(false);
  const [popup, setPopup] = useState<{ show: boolean; message: string; success: boolean }>({
    show: false,
    message: "",
    success: false,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!window.ethereum) {
      alert("Ethereum provider is not available");
      return;
    }

    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    const contract = getContract(signer);

    try {
      const transaction = await contract.checkGlobalHash(hash);

      // Show popup based on the result
      if (transaction) {
        setPopup({
          show: true,
          message: "Huhhh! Your certificate is verified.",
          success: true,
        });
      } else {
        setPopup({
          show: true,
          message: "Oops! Your certificate is not verified.",
          success: false,
        });
      }

      console.log(transaction);
    } catch (error) {
      console.error("Error verifying certificate:", error);
    } finally {
      setLoading(false);
    }
  };

  const closePopup = () => {
    setPopup({ show: false, message: "", success: false });
  };

  const viewCertificate = () => {
    const url = `http://127.0.0.1:8080/ipfs/${hash}`;
    window.open(url, "_blank");
  };

  return (
    <div className="relative">
      {/* Popup */}
      {popup.show && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div
            className={`bg-white rounded-lg shadow-lg p-6 max-w-sm w-full text-center ${
              popup.success ? "border-green-500" : "border-red-500"
            } border-2`}
          >
            <h2
              className={`text-2xl font-bold ${
                popup.success ? "text-green-600" : "text-red-600"
              }`}
            >
              {popup.message}
            </h2>
            <div className="mt-4 flex justify-center gap-4">
              <button
                onClick={closePopup}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Close
              </button>
              {popup.success && (
                <button
                  onClick={viewCertificate}
                  className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  View Certificate
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="w-full max-w-md mx-auto">
        <div className="flex gap-2">
          <input
            type="text"
            value={hash}
            onChange={(e) => setHash(e.target.value)}
            placeholder="Enter IPFS hash to verify"
            className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
          >
            <Search size={20} />
            {"Verify"}
          </button>
        </div>
      </form>
    </div>
  );
};
