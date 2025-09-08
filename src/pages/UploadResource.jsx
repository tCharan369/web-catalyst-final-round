import React, { useState } from 'react';

function UploadResource() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('file', file);
    formData.append('uploadedBy', 'Teacher1'); // later replace with logged-in teacher info

    const res = await fetch('http://localhost:5000/api/resources/upload', {
      method: 'POST',
      body: formData
    });

    const data = await res.json();
    alert(data.message);
  };

  return (
    <form onSubmit={handleSubmit} style={{ margin: '20px' }}>
      <input 
        type="text" 
        placeholder="Title" 
        value={title}
        onChange={(e) => setTitle(e.target.value)} 
        required
      />
      <input 
        type="text" 
        placeholder="Description" 
        value={description}
        onChange={(e) => setDescription(e.target.value)} 
        required
      />
      <input 
        type="file" 
        accept="application/pdf" 
        onChange={(e) => setFile(e.target.files[0])} 
        required
      />
      <button type="submit">Upload</button>
    </form>
  );
}

export default UploadResource;
