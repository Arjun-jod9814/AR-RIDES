import React, { useState, useRef } from 'react';
import { ArrowLeft, Upload, Camera, Smartphone, ShieldCheck } from 'lucide-react';

interface DriverAuthScreenProps {
  onBack: () => void;
  onAuthSuccess: (driverData: any) => void;
}

export function DriverAuthScreen({ onBack, onAuthSuccess }: DriverAuthScreenProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [loginError, setLoginError] = useState(false);
  const [isVerifyingOTP, setIsVerifyingOTP] = useState(false);
  const [otpCode, setOtpCode] = useState('');

  // Forgot Password State
  const [resetStep, setResetStep] = useState<'none' | 'phone' | 'otp' | 'new_password'>('none');
  const [resetPhone, setResetPhone] = useState('');
  const [resetOTP, setResetOTP] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // Sign In State
  const [signInPhone, setSignInPhone] = useState('');
  const [signInPassword, setSignInPassword] = useState('');

  // Sign Up State
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [vehicleModel, setVehicleModel] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [photoBase64, setPhotoBase64] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSignUpInitiate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoBase64) {
      alert('Please upload a driver profile photo to proceed.');
      return;
    }
    if (!fullName || !phone || !password || !vehicleModel || !licenseNumber) {
      alert('Please complete all application fields.');
      return;
    }

    const existingDrivers = JSON.parse(localStorage.getItem('ar_rides_drivers') || '[]');
    if (existingDrivers.some((d: any) => d.phone === phone)) {
      alert('An account with this phone number already exists. Please log in.');
      return;
    }

    setIsVerifyingOTP(true);
    alert(`A verification code has been dispatched to ${phone}.\n\n(Demo Code: 123456)`);
  };

  const handleVerifyOTP = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode !== '123456') {
      alert('Invalid code. Please enter 123456 for this demo.');
      return;
    }

    const newDriver = {
      id: 'driver_' + Date.now(),
      fullName,
      phone,
      password,
      vehicleModel,
      licenseNumber,
      photoBase64
    };

    const existingDrivers = JSON.parse(localStorage.getItem('ar_rides_drivers') || '[]');
    existingDrivers.push(newDriver);
    localStorage.setItem('ar_rides_drivers', JSON.stringify(existingDrivers));
    alert('Driver profile verified and registered successfully!');
    onAuthSuccess(newDriver);
  };

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!signInPhone || !signInPassword) {
      alert('Please enter your phone number and password.');
      return;
    }

    const existingDrivers = JSON.parse(localStorage.getItem('ar_rides_drivers') || '[]');
    const matchedDriver = existingDrivers.find((d: any) => d.phone === signInPhone && d.password === signInPassword);
    
    // Provide a default demo driver if none registered yet
    if (!matchedDriver && signInPhone === '9800000000' && signInPassword === 'driver123') {
      const demoDriver = {
        id: 'driver_demo',
        fullName: 'Rajesh Hamal',
        phone: '9800000000',
        vehicleModel: 'AR Cyber Sedan Prime',
        licenseNumber: 'BA 2 CHA 1234',
        photoBase64: null
      };
      setLoginError(false);
      onAuthSuccess(demoDriver);
      return;
    }

    if (matchedDriver) {
      setLoginError(false);
      onAuthSuccess(matchedDriver);
    } else {
      setLoginError(true);
    }
  };

  // OTP Verification View
  if (isVerifyingOTP) {
    return (
      <div className="w-full h-[100dvh] bg-[#070709] overflow-y-auto relative flex flex-col items-center p-6">
        <button 
          type="button"
          onClick={() => setIsVerifyingOTP(false)} 
          className="absolute top-6 left-6 z-[100] bg-white/5 backdrop-blur-2xl p-3 rounded-full border border-white/10 hover:bg-white/10 transition-colors text-slate-300 hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div className="bg-[#0D0E17]/90 backdrop-blur-2xl border border-indigo-500/30 p-8 rounded-3xl w-full max-w-md my-auto flex flex-col items-center shadow-2xl">
          <div className="w-20 h-20 bg-indigo-600/20 rounded-full flex items-center justify-center mb-6 border border-indigo-500/30 shadow-[0_0_20px_rgba(79,70,229,0.3)]">
            <Smartphone className="w-10 h-10 text-indigo-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Verify Mobile</h2>
          <p className="text-slate-400 text-sm mb-6 text-center">
            We've sent a 6-digit code to <strong>{phone}</strong>. Enter it below to activate your account.
          </p>
          <form onSubmit={handleVerifyOTP} className="w-full space-y-4 text-center">
            <input 
              type="text" 
              placeholder="123456" 
              value={otpCode}
              onChange={e => setOtpCode(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white text-center text-2xl tracking-widest placeholder-slate-600 focus:outline-none focus:border-indigo-500 font-mono" 
              maxLength={6}
            />
            
            <button 
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-4 rounded-xl mt-4 transition-colors flex items-center justify-center space-x-2 cursor-pointer shadow-lg"
            >
              <ShieldCheck className="w-5 h-5" />
              <span>VERIFY & COMPLETE REGISTRATION</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-[100dvh] bg-[#070709] overflow-y-auto relative flex flex-col items-center p-6">
      <button 
        type="button"
        onClick={onBack} 
        className="absolute top-6 left-6 z-[100] bg-white/5 backdrop-blur-2xl p-3 rounded-full border border-white/10 hover:bg-white/10 transition-colors text-slate-300 hover:text-white cursor-pointer"
      >
        <ArrowLeft className="w-6 h-6" />
      </button>

      <div className="bg-[#0D0E17]/90 backdrop-blur-2xl border border-white/10 p-8 rounded-3xl w-full max-w-md my-auto flex flex-col items-center shadow-2xl">
        <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center font-bold text-3xl text-white shadow-[0_0_25px_rgba(79,70,229,0.5)] border border-indigo-400/40 mb-4">
          AR
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">{isSignUp ? 'Driver Partner Application' : 'Driver Partner Portal'}</h2>
        <p className="text-slate-400 text-xs mb-6 text-center">
          {isSignUp ? 'Drive with AR-RIDES in Nepal and earn executive rates.' : 'Sign in to access your dispatch dashboard.'}
        </p>

        {isSignUp ? (
          <form onSubmit={handleSignUpInitiate} className="w-full space-y-3.5">
            {/* Photo Upload */}
            <div className="flex flex-col items-center justify-center space-y-2 mb-2">
              <input 
                type="file" 
                accept="image/*" 
                ref={fileInputRef} 
                onChange={handlePhotoUpload} 
                className="hidden" 
              />
              <button 
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="relative w-24 h-24 rounded-full border-2 border-dashed border-white/20 flex flex-col items-center justify-center bg-black/40 hover:bg-white/5 transition-colors group overflow-hidden cursor-pointer"
              >
                {photoBase64 ? (
                  <>
                    <img src={photoBase64} alt="Driver" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Camera className="w-6 h-6 text-white" />
                    </div>
                  </>
                ) : (
                  <>
                    <Upload className="w-6 h-6 text-slate-400 mb-1 group-hover:text-white transition-colors" />
                    <span className="text-[10px] text-slate-400 font-medium group-hover:text-white transition-colors">ADD PHOTO</span>
                  </>
                )}
              </button>
            </div>

            <input 
              type="text" 
              placeholder="Full Legal Name" 
              value={fullName}
              onChange={e => setFullName(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl p-3.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500" 
            />
            <input 
              type="tel" 
              placeholder="Mobile Phone (+977)" 
              value={phone}
              onChange={e => setPhone(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl p-3.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500" 
            />
            <input 
              type="text" 
              placeholder="Vehicle Model (e.g. BYD Atto 3 / Suzuki Alto)" 
              value={vehicleModel}
              onChange={e => setVehicleModel(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl p-3.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500" 
            />
            <input 
              type="text" 
              placeholder="License Plate Number (e.g. BA 2 CHA 1234)" 
              value={licenseNumber}
              onChange={e => setLicenseNumber(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl p-3.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500" 
            />
            <input 
              type="password" 
              placeholder="Create Account Password" 
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl p-3.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500" 
            />
            
            <button 
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-4 rounded-xl mt-4 transition-colors flex items-center justify-center cursor-pointer shadow-lg text-xs uppercase tracking-wider"
            >
              CONTINUE TO VERIFICATION
            </button>
          </form>
        ) : (
          <div className="w-full">
            {loginError && (
              <div className="mb-5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/50 text-center">
                <p className="text-red-400 font-bold text-xs mb-1.5">ACCOUNT NOT FOUND</p>
                <p className="text-[11px] text-slate-400 mb-2">Check details or use demo credentials (Phone: 9800000000, Pass: driver123)</p>
                <button 
                  type="button"
                  onClick={() => {
                    setLoginError(false);
                    setIsSignUp(true);
                  }} 
                  className="text-white bg-red-500 hover:bg-red-600 px-3 py-1.5 rounded-lg font-bold text-xs transition-colors cursor-pointer"
                >
                  CREATE ACCOUNT
                </button>
              </div>
            )}

            <form onSubmit={handleSignIn} className="w-full space-y-3.5">
              <input 
                type="tel" 
                placeholder="Mobile Phone" 
                value={signInPhone}
                onChange={e => {
                  setSignInPhone(e.target.value);
                  setLoginError(false);
                }}
                className="w-full bg-black/40 border border-white/10 rounded-xl p-3.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500" 
              />
              <input 
                type="password" 
                placeholder="Password" 
                value={signInPassword}
                onChange={e => {
                  setSignInPassword(e.target.value);
                  setLoginError(false);
                }}
                className="w-full bg-black/40 border border-white/10 rounded-xl p-3.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500" 
              />
              
              <button 
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-4 rounded-xl mt-2 transition-colors cursor-pointer shadow-lg text-xs uppercase tracking-wider"
              >
                SIGN IN AS DRIVER
              </button>

              <div className="p-3 bg-white/[0.02] border border-white/5 rounded-xl text-center text-[11px] text-slate-400">
                Demo driver credentials: Phone <strong>9800000000</strong> · Pass <strong>driver123</strong>
              </div>
            </form>
          </div>
        )}

        <div className="mt-6 pt-5 border-t border-white/10 w-full text-center">
          <p className="text-slate-400 text-xs">
            {isSignUp ? 'Already registered?' : 'Want to drive with AR-RIDES?'}
            <button 
              type="button"
              onClick={() => setIsSignUp(!isSignUp)} 
              className="ml-2 text-indigo-400 hover:text-indigo-300 font-bold transition-colors cursor-pointer"
            >
              {isSignUp ? 'Sign In' : 'Apply Now'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
