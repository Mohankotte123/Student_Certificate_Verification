import React from 'react';
import { Download, User } from 'lucide-react';

interface StudentDashboardProps {
  address: string;
  certificates: string[];
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({ address, certificates }) => {
  const handleDownload = async (ipfsHash: string) => {
    try {
      // Construct the URL using the provided IPFS gateway
      const url = `http://127.0.0.1:8080/ipfs/${ipfsHash}`;
      
      // Fetch the file from the IPFS gateway
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch file from IPFS: ${response.statusText}`);
      }
      
      // Convert the response into a Blob
      const file = await response.blob();
      
      // Create a download link for the file
      const fileUrl = URL.createObjectURL(file);
      const a = document.createElement('a');
      a.href = fileUrl;
      a.download = `certificate-${ipfsHash}${getFileExtension(file.type)}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
  
      // Revoke the temporary object URL to free up memory
      URL.revokeObjectURL(fileUrl);
    } catch (error) {
      console.error("Error downloading certificate:", error);
    }
  };
  

  const getFileExtension = (mimeType: string) => {
    switch (mimeType) {
      case 'application/pdf':
        return '.pdf';
      case 'image/jpeg':
        return '.jpg';
      case 'image/png':
        return '.png';
      default:
        return '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-blue-100 rounded-full">
            <User size={24} className="text-blue-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold">Student Profile</h2>
            <p className="text-gray-600">{address}</p>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4">Your Certificates</h3>
        {certificates.length === 0 ? (
          <p className="text-gray-500">No certificates found.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {certificates.map((hash, index) => (
              <div key={index} className="p-4 border rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                <div className="flex flex-col gap-2">
                  <span className="font-mono text-sm text-gray-600 break-all">{hash}</span>
                  <button
                    onClick={() => handleDownload(hash)}
                    className="flex items-center gap-2 text-blue-600 hover:text-blue-700 bg-white px-4 py-2 rounded-md border border-blue-200 hover:border-blue-300 transition-colors"
                  >
                    <Download size={20} />
                    View Certificate
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};