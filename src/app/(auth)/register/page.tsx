import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Buat akun",
  description: "Buat ruang kerja SakuMind AI gratis Anda.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
