import './App.css';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './Components/Operations/Login';
import Home from './Components/Dashboard/Home';
import NewCustomer from './Components/Dashboard/NewCustomer';
import UserPrivilege from './Components/Dashboard/UserPrivelege';
import ListCustomer from './Components/Dashboard/ListCustomer';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/home" element={<Home />} />
        <Route path="/customers" element={<ListCustomer />} />
        <Route path="/add-customer" element={<NewCustomer />} />
        <Route path="/user-privilege" element={<UserPrivilege />} />
      </Routes>
    </Router>
  );
}
export default App;
