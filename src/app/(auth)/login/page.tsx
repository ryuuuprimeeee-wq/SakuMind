import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Masuk",
  description: "Masuk ke ruang kerja SakuMind AI Anda.",
};

export default function LoginPage() {
  return <LoginForm />;
}
