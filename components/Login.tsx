import React, { useState } from 'react';
import { Lock, User, ArrowRight } from 'lucide-react';

interface LoginProps {
  onLogin: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'admin' && password === 'admin123') {
      onLogin();
    } else {
      setError('Access Denied. Invalid Credentials.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-black">
      {/* Background Image */}
      <div 
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: 'url("https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?q=80&w=2560&auto=format&fit=crop")', // Dark misty abstract
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 0.6
        }}
      />
      
      {/* Gradient Overlay for Mood */}
      <div className="absolute inset-0 z-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
      <div className="absolute inset-0 z-0 bg-gradient-to-r from-black/80 via-transparent to-black/80" />

      {/* Login Card */}
      <div className="max-w-md w-full space-y-8 p-10 bg-black/40 backdrop-blur-xl rounded-2xl shadow-[0_0_50px_-12px_rgba(0,0,0,0.7)] border border-white/10 relative z-10 animate-fade-in-up">
        
        <div className="text-center relative">
          <div className="absolute -top-16 left-1/2 transform -translate-x-1/2">
             <div className="h-24 w-24 rounded-full bg-green-500/10 flex items-center justify-center border border-green-500/30 shadow-[0_0_30px_rgba(34,197,94,0.2)] backdrop-blur-sm">
                <Lock className="h-10 w-10 text-green-400" />
             </div>
          </div>
          
          <h2 className="mt-10 text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-green-200 via-white to-green-200 tracking-tight drop-shadow-lg">
            StrainSense
          </h2>
          <p className="mt-2 text-sm text-green-200/60 font-medium tracking-[0.2em] uppercase">
            Gateway to the Unknown
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-5">
            <div className="relative group">
              <div className="absolute inset-0 bg-green-500/20 rounded-lg blur opacity-0 group-hover:opacity-100 transition duration-500"></div>
              <div className="relative">
                <User className="absolute left-3 top-3.5 h-5 w-5 text-gray-500 group-focus-within:text-green-600 transition-colors z-20" />
                <input
                  type="text"
                  required
                  className="block w-full pl-10 pr-3 py-3 border border-transparent rounded-lg leading-5 bg-white/90 text-black placeholder-gray-500 focus:outline-none focus:bg-white focus:ring-2 focus:ring-green-500/50 focus:border-green-500 sm:text-sm transition-all duration-300 shadow-inner"
                  placeholder="Identify Yourself"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
            </div>

            <div className="relative group">
              <div className="absolute inset-0 bg-green-500/20 rounded-lg blur opacity-0 group-hover:opacity-100 transition duration-500"></div>
              <div className="relative">
                <Lock className="absolute left-3 top-3.5 h-5 w-5 text-gray-500 group-focus-within:text-green-600 transition-colors z-20" />
                <input
                  type="password"
                  required
                  className="block w-full pl-10 pr-3 py-3 border border-transparent rounded-lg leading-5 bg-white/90 text-black placeholder-gray-500 focus:outline-none focus:bg-white focus:ring-2 focus:ring-green-500/50 focus:border-green-500 sm:text-sm transition-all duration-300 shadow-inner"
                  placeholder="Enter Secret Key"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="text-red-200 text-sm text-center bg-red-900/40 border border-red-500/30 p-3 rounded-lg backdrop-blur-sm animate-pulse">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="group relative w-full flex justify-center py-3.5 px-4 border border-transparent text-sm font-bold rounded-lg text-black bg-gradient-to-r from-green-400 to-emerald-600 hover:from-green-300 hover:to-emerald-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-all duration-300 transform hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(34,197,94,0.6)]"
          >
            <span className="absolute left-0 inset-y-0 flex items-center pl-3">
               <ArrowRight className="h-5 w-5 text-black/50 group-hover:text-black transition-colors" />
            </span>
            ENTER THE PORTAL
          </button>
        </form>
        
        <div className="text-center text-xs text-gray-500 mt-4">
            <span className="opacity-50">SECURE CONNECTION ESTABLISHED</span>
        </div>
      </div>
    </div>
  );
};

export default Login;