import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "@/stores/authStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

export default function Login() {
  const navigate = useNavigate();
  const { signIn, loading, sendOtp, verifyOtp } = useAuthStore();

  const [method, setMethod] = useState<"email" | "phone">("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleEmailLogin = async () => {
    setIsSubmitting(true);

    const { error } = await signIn(email, password);
    if (error) {
      toast({
        title: "Login failed",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({ title: "Welcome Back!" });
      // go to home (where your dashboard actually is)
      navigate("/", { replace: true });
    }

    setIsSubmitting(false);
  };

  const handleSendOtp = async () => {
    setIsSubmitting(true);

    const { error } = await sendOtp(phone.trim());
    if (error) {
      toast({
        title: "OTP Error",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({ title: "OTP sent", description: "Check your phone" });
      setOtpSent(true);
    }

    setIsSubmitting(false);
  };

  const handleVerifyOtp = async () => {
    setIsSubmitting(true);

  const { error } = await verifyOtp(phone.trim(), otp.trim());
  if (error) {
    toast({
      title: "Verification Failed",
      description: error.message,
      variant: "destructive",
    });
  } else {
    toast({ title: "Login Successful" });
    // go to home/dashboard route
    navigate("/", { replace: true });
  }

  setIsSubmitting(false);
};

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 via-white to-green-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center">
            Welcome Back
          </CardTitle>
          <CardDescription className="text-center">
            Login to your account
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="flex gap-3 mb-4">
            <Button
              variant={method === "email" ? "default" : "outline"}
              className="w-1/2"
              onClick={() => setMethod("email")}
            >
              Email
            </Button>
            <Button
              variant={method === "phone" ? "default" : "outline"}
              className="w-1/2"
              onClick={() => setMethod("phone")}
            >
              Phone OTP
            </Button>
          </div>

          {method === "email" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-2">
                <Label>Password</Label>
                <Input
                  type="password"
                  placeholder="••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              <Button
                className="w-full"
                onClick={handleEmailLogin}
                disabled={isSubmitting || loading}
              >
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Sign In"
                )}
              </Button>
            </div>
          )}

          {method === "phone" && (
            <div className="space-y-4">
              <Input
                placeholder="+91XXXXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={isSubmitting}
              />

              {!otpSent ? (
                <Button
                  className="w-full"
                  onClick={handleSendOtp}
                  disabled={loading || isSubmitting}
                >
                  {isSubmitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Send OTP"
                  )}
                </Button>
              ) : (
                <>
                  <Input
                    placeholder="Enter OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    disabled={isSubmitting}
                  />

                  <Button
                    className="w-full"
                    onClick={handleVerifyOtp}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      "Verify & Login"
                    )}
                  </Button>
                </>
              )}
            </div>
          )}

          <div className="mt-4 text-center text-sm">
            New here?{" "}
            <Link
              to="/signup"
              className="text-primary hover:underline font-medium"
            >
              Create Account
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
