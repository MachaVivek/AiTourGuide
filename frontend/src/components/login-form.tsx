import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"

import aiTourGuideImage1 from "@/assets/aiTourGuide_image1.png";
import { useState, useEffect } from "react"
import Loader from "./Loader"
import { OTPForm } from "./otp-form"
import axios from "axios"
import useAppDispatch from "@/hooks/useAppDispatch"
import { setUser } from "@/store/slices/userSlice"
import { useAppSelector } from "@/hooks/useAppSelector"
import { setCredentials } from "@/store/slices/authSlice"
import { axiosInstance } from "@/apis/axios"

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const auth = useAppSelector((state: any) => state.auth);

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState<Boolean>(false);
  const [showOtpVerificationPage, setShowOtpVerificationPage] = useState<Boolean>(false);

  useEffect(() => {
    if (auth?.isAuthenticated && auth?.user) {
      if (auth.user.role === 2) {
        navigate("/adminDashboard", { replace: true });
      } else {
        navigate("/userDashboard", { replace: true });
      }
    }
  }, [auth, navigate]);

  const onClickRegister = () => {
    navigate("/register")
  }

  const loginHandler = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      const payload = {
        email: email,
        password: password
      }
      const response = await axiosInstance.post("/users/login", payload);
      if (response) {
        const res = response.data;
        const isAdmin = res.user.role === 2;
        
        // Dispatch to authSlice
        dispatch(setCredentials({ user: res.user, accessToken: res.access_token }));
        // Maintain userSlice for backward compatibility for now
        dispatch(setUser(res.user));
        
        if (isAdmin) {
          navigate("/adminDashboard")
        } else {
          navigate("/userDashboard")
        }
        toast.success("Your are successfully logged in")
      }
    } catch (error) {
      let message= "Error logging in, please try again";
      if (axios.isAxiosError(error)) {
        const errRes = error.response?.data;
        console.log("errRes", errRes);
        message =
          errRes?.detail ||
          "Error logging in, please try again";
      }
      toast.error(message)

    } finally {
      setLoading(false);
    }
  }

  // when user clicks on forgor password
  const forgotPasswordHandler = async () => {
    if (!email) {
      toast.error("Please enter your email to reset password");
      return;
    }
    await sendOtpRequest();
  }
  // it will generate otp
  const sendOtpRequest = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.post(`/users/send-otp?email=${email}`);
      if (response) {
        if (showOtpVerificationPage === false) {
          setShowOtpVerificationPage(true);
        }
        toast.info("An OTP has been sent to your email.");
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to send OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  }
  // when user enter otp and click on verify
  const otpVerification = async (otp: string) => {
    setLoading(true);
    try {
      const response = await axiosInstance.post(`/users/verify-otp?email=${email}&otp=${otp}`);
      if (response.data.message === "OTP verified") {
        toast.success("OTP verified successfully");
        setShowOtpVerificationPage(false);
        navigate("/forgotPassword", { state: { email } });
      }
    } catch (error) {
      let message = "Failed to verify OTP. Please try again.";
      if (axios.isAxiosError(error)) {
        message = error.response?.data?.detail || message;
      }
      toast.error(message);
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {loading && <Loader fullscreen />}

      {showOtpVerificationPage ?
        <OTPForm email={email} onVerify={otpVerification} onResend={sendOtpRequest} /> : <div className="bg-muted flex min-h-svh flex-col items-center justify-center p-6 md:p-10">
          <div className="w-full max-w-sm md:max-w-4xl">
            <div className={cn("flex flex-col gap-6", className)} {...props}>
              <Card className="overflow-hidden p-0">
                <CardContent className="grid p-0 md:grid-cols-2">
                  <form className="p-6 md:p-8" onSubmit={loginHandler}>
                    <FieldGroup>
                      <div className="flex flex-col items-center gap-2 text-center">
                        <h1 className="text-2xl font-bold">Welcome back</h1>
                        <p className="text-muted-foreground text-balance">
                          Login to your Acme Inc account
                        </p>
                      </div>
                      <Field>
                        <FieldLabel htmlFor="email">Email</FieldLabel>
                        <Input
                          id="email"
                          type="email"
                          placeholder="name@example.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                        />
                      </Field>
                      <Field>
                        <div className="flex items-center">
                          <FieldLabel htmlFor="password">Password</FieldLabel>
                          <FieldDescription onClick={forgotPasswordHandler} className="ml-auto text-sm underline-offset-2 hover:underline text-white">
                            Forgot your password?
                          </FieldDescription>
                        </div>
                        <Input
                          id="password"
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                        />
                      </Field>
                      <Field>
                        <Button type="submit">Login</Button>
                      </Field>

                      <FieldDescription className="text-center">
                        Don&apos;t have an account?{" "}
                        <span
                          onClick={onClickRegister}
                          className="text-neutral-400 hover:underline cursor-pointer"
                        >
                          Sign up
                        </span>
                      </FieldDescription>

                    </FieldGroup>
                  </form>
                  <div className="bg-muted relative hidden md:block">
                    <img
                      src={aiTourGuideImage1}
                      alt="Image"
                      className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.8] dark:grayscale"
                    />
                  </div>
                </CardContent>
              </Card>
              <FieldDescription className="px-6 text-center">
                Ai tour guide with you then no worries about your journey
              </FieldDescription>
            </div>
          </div>
        </div>}
    </>

  )
}