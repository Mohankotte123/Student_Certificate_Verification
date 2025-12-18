import React, { useState } from 'react';
import { ethers } from 'ethers';
import { Upload } from 'lucide-react';
import { uploadToIPFS } from '../utils/ipfs';
import {getContract} from '../utils/web3'

interface CertificateFormProps {
  onIssue: (data: {
    studentAddress: string;
    name: string;
    courseName: string;
    ipfsHash: string;
  }) => Promise<void>;
}

export const CertificateForm: React.FC<CertificateFormProps> = ({ onIssue }) => {
  const [formData, setFormData] = useState({
    studentAddress: '',
    name: '',
    courseName: '',
  });
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      alert('Please select a certificate file');
      return;
    }

    if (!window.ethereum) {
      alert({ title: 'Ethereum provider is not available', status: 'error' });
      return;
    }

    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();

    const contract = getContract(signer);

    setLoading(true);
    try {
      // Upload file to IPFS
      const ipfsHash = await uploadToIPFS(file);
      const transaction = await contract.issueCertificate(formData.studentAddress,ipfsHash,formData.name,formData.courseName);
      await transaction.wait(); 
      // await onIssue({ ...formData, ipfsHash });
      
      // Reset form
      setFormData({ studentAddress: '', name: '', courseName: '' });
      setFile(null);
      
      // Reset file input
      const fileInput = document.getElementById('certificateFile') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
    } catch (error) {
      console.error("Error issuing certificate:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 w-full max-w-md">
      <div>
        <label className="block text-sm font-medium text-gray-700">Student Address</label>
        <input
          type="text"
          value={formData.studentAddress}
          onChange={(e) => setFormData(prev => ({ ...prev, studentAddress: e.target.value }))}
          className="mt-1 w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Student Name</label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
          className="mt-1 w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Course Name</label>
        <input
          type="text"
          value={formData.courseName}
          onChange={(e) => setFormData(prev => ({ ...prev, courseName: e.target.value }))}
          className="mt-1 w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Certificate File</label>
        <input
          id="certificateFile"
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={handleFileChange}
          className="mt-1 w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
      >
        <Upload size={20} />
        {loading ? 'Issuing...' : 'Issue Certificate'}
      </button>
    </form>
  );
};