

// export const uploadToIPFS = async (file: File): Promise<string> => {
//   try {
//     const formData = new FormData();
//     formData.append('file', file);

//     const response = await fetch(`${ipfsClient}/add`, {
//       method: 'POST',
//       body: formData
//     });

//     const data = await response.json();
//     console.log(data.hash);
//     return data.Hash;
//   } catch (error) {
//     console.error("Error uploading to IPFS:", error);
//     throw error;
//   }
// };
import { create } from 'ipfs-http-client';

const ipfsClient = create({
  url: 'http://localhost:5001', // Default local IPFS API address
});

export const uploadToIPFS = async (file: File) => {
  try {
    const added = await ipfsClient.add(file);
    console.log(added.path);
    return added.path;  // Return IPFS hash
  } catch (error) {
    console.error('Error uploading file to IPFS:', error);
    throw new Error('Error uploading file to IPFS: ');
  }
};


export const retrieveFromIPFS = async (cid: string): Promise<File> => {
  try {
    const response = await fetch(`${ipfsClient}/cat?arg=${cid}`);
    const blob = await response.blob();
    return new File([blob], `certificate-${cid}.html`, { type: 'text/html' });
  } catch (error) {
    console.error("Error retrieving from IPFS:", error);
    throw error;
  }
};