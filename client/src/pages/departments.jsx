import { useEffect, useState } from 'react';
// import axios from "axios";
import { useNavigate } from 'react-router-dom'; 
 import '../styles/department.css';

export default function Departments() {
  const [departments, setDepartments] = useState([]);
   const navigate = useNavigate();
  useEffect(() => {
    fetch('http://localhost:5000/api/departments') // backend port
      .then(res => res.json())
      .then(data => setDepartments(data))
      .catch(err => console.error('Failed to fetch:', err));
  }, []);

 const handleClick = (id) => {
    navigate(`/departments/${id}`);
  };


  return (
   
    
      <div className="dept-root">
  <h2 className="mb-4 fw-bold dept-title">Our Departments</h2>
  <div className="row-custom">
    {departments.map((dept, index) => (
      <div 
        key={index} 
        className="col-custom"
        onClick={() => handleClick(dept.id)}
      >
        <div className="dept-card shadow-sm rounded">
          <h5 className="text-primary">{dept.name}</h5>
        </div>
      </div>
    ))}
  </div>
</div>



  );
}
