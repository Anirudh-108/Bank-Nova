import { useState, type FormEvent } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { authApi } from "@/api/banking";
import { getErrorMessage } from "@/api/client";
import { BrandLogo } from "@/components/BrandLogo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function RegisterPage() {
  const [, setLocation] = useLocation();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const res = await authApi.register({
        fullName,
        email,
        mobile,
        password,
      });
      if (!res.success) throw new Error(res.message);
      setSuccess("Account created. You can sign in now.");
      setTimeout(() => setLocation("/login"), 800);
    } catch (err) {
      setError(getErrorMessage(err, "Registration failed"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen bg-black">
      <div className="pointer-events-none absolute inset-0 financial-grid-bg opacity-20" />
      <div className="relative z-10 mx-auto flex min-h-screen max-w-lg flex-col justify-center px-4 py-12">
        <Link href="/" className="mb-6 inline-flex self-center rounded-lg bg-white px-3 py-2">
          <BrandLogo imgClassName="h-12 max-w-[240px]" />
        </Link>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-white">Create your account</CardTitle>
              <p className="text-sm text-[#FF5A48]">Join BankNova in minutes</p>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={onSubmit}>
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full name</Label>
                  <Input
                    id="fullName"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    minLength={2}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="mobile">Mobile (10-digit India)</Label>
                  <Input
                    id="mobile"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    pattern="[6-9][0-9]{9}"
                    required
                    placeholder="9876543210"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password (8–64 chars)</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={8}
                    maxLength={64}
                    required
                  />
                </div>
                {error && <p className="text-sm text-red-400">{error}</p>}
                {success && <p className="text-sm text-emerald-400">{success}</p>}
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Creating…" : "Register"}
                </Button>
              </form>
              <p className="mt-4 text-center text-sm text-zinc-400">
                Already have an account?{" "}
                <Link href="/login" className="text-[#FF5A48] hover:underline">
                  Sign in
                </Link>
              </p>
              <Link
                href="/"
                className="mt-4 inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to home
              </Link>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
