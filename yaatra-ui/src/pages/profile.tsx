import React from "react";
import { Link } from "wouter";
import { useAuth } from "../components/auth-provider";

export default function ProfilePage() {
  const { user, logout } = useAuth();

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen text-xl text-gray-700">
        Loading profile...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-teal-100 via-white to-yellow-100 p-4">
      <div className="w-full max-w-md bg-white/80 backdrop-blur-xl rounded-xl shadow-xl border border-white/40 p-8">

        <h1 className="text-3xl font-bold text-center text-teal-700 mb-4">
          Your Profile
        </h1>

        <div className="space-y-4 text-gray-700 text-lg">

          <div className="p-3 bg-gray-100 rounded-lg">
            <span className="font-semibold">Username:</span> {user.username}
          </div>

          {user.name && (
            <div className="p-3 bg-gray-100 rounded-lg">
              <span className="font-semibold">Name:</span> {user.name}
            </div>
          )}

          {user.email && (
            <div className="p-3 bg-gray-100 rounded-lg">
              <span className="font-semibold">Email:</span> {user.email}
            </div>
          )}

          {user.ecoProfilePoints !== undefined && (
            <div className="p-3 bg-gray-100 rounded-lg">
              <span className="font-semibold">Eco Profile Points:</span>{" "}
              {user.ecoProfilePoints}
            </div>
          )}

        </div>

        <Link href="/eco">
          <button className="w-full mt-3 py-2 rounded-lg bg-green-600 text-white font-semibold hover:bg-green-700 transition">
            🌱 View Eco Profile
          </button>
        </Link>

        <button
          onClick={logout}
          className="w-full mt-3 py-2 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 transition"
        >
          Logout
        </button>

      </div>
    </div>
  );
}
