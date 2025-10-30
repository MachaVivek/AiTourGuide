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
import { useState } from "react"
import Loader from "./Loader"
import { OTPForm } from "./otp-form"

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState<Boolean>(false);
  const [showOtpVerificationPage, setShowOtpVerificationPage] = useState<Boolean>(false);

  let isAdmin = false;

  const onClickRegister = () => {
    navigate("/register")
  }

  const loginHandler = (event: React.FormEvent) => {
    event.preventDefault();
    try {
      console.log(email, password);
      const response = {
        isAdmin: false
      }
      if (response) {
        toast.success("Your are successfully logged in")
      }
      if (isAdmin) navigate("/adminDashboard"); else navigate("/userDashboard")
    } catch (error) {
      console.error(error);
      toast.error("Error in loggging, please try again")
    } finally {
      setLoading(false);
    }
  }

  const [generatedOtp, setGeneratedOtp] = useState<String>("");
  // when user clicks on forgor password
  const forgotPasswordHandler = () => {
    generateOtp();
  }
  // it will generate otp
  const generateOtp = () => {
    if (showOtpVerificationPage === false) {
      setShowOtpVerificationPage(true);
    }
    setGeneratedOtp("123456");
    toast.info("Otp has sent to your email");
  }
  // when user enter otp and click on verify
  const otpVerification = (otp: string) => {
    if (otp === generatedOtp) {
      toast.success("Otp verified");
      setShowOtpVerificationPage(false);
      // now navigate to the forgotpassword page
      navigate("/forgotPassword");
    } else {
      toast.error("Invalid Otp")
    }
  }

  return (
    <>
      {loading && <Loader fullscreen />}

      {showOtpVerificationPage ?
        <OTPForm email={email} onVerify={otpVerification} onResend={generateOtp} /> : <div className="bg-muted flex min-h-svh flex-col items-center justify-center p-6 md:p-10">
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
