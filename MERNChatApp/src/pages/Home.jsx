import React from "react";

const Home = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-blue-100">
      <div className="m-5 bg-white rounded-2xl shadow-lg w-full h-full md:w-3/5 flex flex-row">
        <div className="w-full md:w-1/2 p-8">
          <h1 className="text-xl font-bold text-blue-600 mt-4 mb-6">Welcome to MERNChat</h1>
          <p className="text-gray-600 mb-6 ">Experience seamless group communication with our modern chat
              platform. Connect with teams, friends, and communities in
              real-time with advanced features like typing indicators and online
              status.</p>
          <p className="text-gray-600 mt-6 mb-10">please Signin or Signup</p>
          <div className="flex flex-col md:flex-row justify-around">
            <a href="/login" className="pl-4 pr-4 pt-1 pb-1 border rounded border-blue-400 bg-blue-300 mt-3">Signin</a>
            <a href="/register" className="pl-4 pr-4 pt-1 pb-1 border rounded border-blue-400 bg-blue-300 mt-3">Signup</a>
          </div>
        </div>
        <div className="hidden md:flex mb-15 w-1/2">
          <img src="/image.png" alt="Chat" className="w-full h-full object-fill" />
        </div>
      </div>
    </div>
  );
};

export default Home;
