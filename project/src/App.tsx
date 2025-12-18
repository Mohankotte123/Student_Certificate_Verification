import React, { useState, useEffect } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import { WalletConnect } from './components/WalletConnect';
import { VerificationForm } from './components/VerificationForm';
import { CertificateForm } from './components/CertificateForm';
import { StudentDashboard } from './components/StudentDashboard';
import { connectWallet } from './utils/web3';

function App() {
  const [address, setAddress] = useState<string | null>(null);
  const [isOwner, setIsOwner] = useState(false);
  const [certificates, setCertificates] = useState<string[]>([]);
  const [contract, setContract] = useState<any>(null);

  useEffect(() => {
    const init = async () => {
      if (address) {
        const { contract: c } = await connectWallet();
        setContract(c);
        const owner = await c.owner();
        setIsOwner(owner.toLowerCase() === address.toLowerCase());
        
        if (!isOwner) {
          try {
            const certs = await c.getCertificates(address);
            setCertificates(certs);
          } catch (error) {
            toast.error("You don't have any certificates");
          }
        }
      }
    };
    
    init();
  }, [address]);

  const handleVerify = async (hash: string) => {
    try {
      const isValid = await contract.checkGlobalHash(hash);
      if (isValid) {
        toast.success("Superrr! Your certificate is verified!");
      } else {
        toast.error("OOPS! Certificate is not verified");
      }
      return isValid;
    } catch (error) {
      toast.error("Error verifying certificate");
      return false;
    }
  };

  const handleIssue = async (data: any) => {
    try {
      await contract.issueCertificate(
        data.studentAddress,
        data.ipfsHash,
        data.name,
        data.courseName
      );
      toast.success("Certificate issued successfully!");
    } catch (error) {
      toast.error("Error issuing certificate");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Toaster position="top-right" />
      
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Certificate Verification System</h1>
          {!address && <WalletConnect onConnect={setAddress} />}
        </div>

        {!address ? (
          <div className="space-y-8">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-4">Verify Certificate</h2>
              <VerificationForm onVerify={handleVerify} />
            </div>
          </div>
        ) : isOwner ? (
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">Issue Certificate</h2>
            <CertificateForm onIssue={handleIssue} />
          </div>
        ) : (
          <StudentDashboard address={address} certificates={certificates} />
        )}
      </div>
    </div>
  );
}

export default App;