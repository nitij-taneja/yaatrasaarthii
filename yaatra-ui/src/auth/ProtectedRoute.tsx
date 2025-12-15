import { Redirect } from "wouter";
import { useAuth } from "./auth-provider";

export const ProtectedRoute = ({ children }: { children: JSX.Element }) => {
  const { token } = useAuth();
  if (!token) return <Redirect to="/auth" />;
  return children;
};
