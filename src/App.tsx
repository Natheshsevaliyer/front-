import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./Auth/Login/Login";
import Dashboard from "./pages/Dashboard/Dashboard"; 
import Profile from "./pages/Profile/Profile"
import GenerateLabel from "./pages/GenerateLabel/GenerateLabel";
import UpdateTrack from "./pages/UpdateTrack/UpdateTrack"
import ForgotPassword from "./Auth/ForgotPassword/Forgotpassword";
import ResetPassword from "./Auth/ResetPassword/ResetPassword";
import UpdateShipment from "./pages/UpdateShipment/UpdateShipment";
import FetchOrders from "./pages/FetchOrders/FetchOrders";
import "./App.css";

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path='/profile' element={<Profile/>}/>
        <Route path="/generate-label" element={<GenerateLabel/>}/>
        <Route path='/update-tracking' element={<UpdateTrack/>}/>
        <Route path='/forget-password' element={<ForgotPassword/>}/>
        <Route path='/reset-password' element={<ResetPassword/>}/>
        <Route path='/update-shipment' element={<UpdateShipment/>}/>
        <Route path='/fetch-orders' element={<FetchOrders/>}/>
      </Routes>
    </BrowserRouter>
  );
};

export default App;