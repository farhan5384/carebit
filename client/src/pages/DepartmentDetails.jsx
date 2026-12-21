import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';

import '../styles/DepartmentDetails.css';

export default function DepartmentDetails() {
  const { id } = useParams();
  const [department, setDepartment] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`http://localhost:5000/api/departments/${id}`)
      .then(res => res.json())
      .then(data => setDepartment(data))
      .catch(err => console.error('Failed to fetch department details:', err));
  }, [id]);

  if (!department) return <p className="text-center mt-5">Loading...</p>;

  return (
    <div className="container mt-5 pt-5">
      <h2 className="text-center mb-4 fw-bold">{department.dept_name}</h2>
      <p className="text-center"><strong>Head:</strong> {department.dept_head}</p>
      <p className="text-center"><strong>Location:</strong> {department.location}</p>

    


      <div className="row mt-4 g-4">
  {department.doctors.map((doc, index) => (
    <div key={index} className="col-md-4 d-flex">
      <div className="doctor-card p-3 shadow-sm rounded w-100">
        <h5>{doc.name}</h5>
       <button
  className="btn btn-outline-light mt-auto"
  onClick={() => navigate(`/doctors/${doc.doctor_id}`)}
>
  View Details
</button>

      </div>
    </div>
  ))}
</div>
    </div>
  );
}
