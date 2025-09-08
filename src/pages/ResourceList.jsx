import React, { useEffect, useState } from 'react';

function ResourceList() {
  const [resources, setResources] = useState([]);

  useEffect(() => {
    fetch('http://localhost:5000/api/resources')
      .then(res => res.json())
      .then(data => setResources(data));
  }, []);

  return (
    <div>
      <h2>Available Resources</h2>
      <ul>
        {resources.map((res) => (
          <li key={res._id}>
            <strong>{res.title}</strong> – {res.description}
            <br />
            <a href={`http://localhost:5000${res.fileUrl}`} target="_blank" rel="noreferrer">
              Download PDF
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default ResourceList;
