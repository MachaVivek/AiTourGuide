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
import { useState, useEffect, type FormEvent } from "react"
import { toast } from "sonner"
import aiTourGuideImage3 from "@/assets/aiTourGuide_image3.png";
import { OTPForm } from "./otp-form"
import Loader from "./Loader"
import axios from "axios";
import { useAppSelector } from "@/hooks/useAppSelector"

export function SignupForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.user);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOtpVerificationPage, setShowOtpVerificationPage] = useState<Boolean>(false);
  const [loading, setLoading] = useState<Boolean>(false);

  useEffect(() => {
    if (user && user.email) {
      if (user.email === "vivek@gmail.com") {
        navigate("/adminDashboard", { replace: true });
      } else {
        navigate("/userDashboard", { replace: true });
      }
    }
  }, [user, navigate]);

  const loginClickHandler = () => {
    navigate("/login")
  }

  // user clicks on register button then otp is generated
  const registerHandler = (event: FormEvent) => {
    event.preventDefault();
    if (password !== confirmPassword) {
      toast.error("Password and Confirm Password is not matching");
      return;
    }
    generateOtp();
  }
  // now user visible otp page where he enter otp
  const [generatedOtp, setGeneratedOtp] = useState<String>("");
  const generateOtp = () => {
    if(showOtpVerificationPage === false){
      setShowOtpVerificationPage(true);
    }
    setGeneratedOtp("123456");
    toast.info("Otp has sent to your email");
  }

  // when user enter otp and click on verify
  const otpVerification= async(otp :string) =>{
    if(otp === generatedOtp){
      toast.success("Otp verified");
      setShowOtpVerificationPage(false);
      // call the backend with the user data
      try {
        setLoading(true);
        const payload= {
          email: email,
          password: password
        }
        const response= await axios.post("/api/users/register", payload);
        if(response){
          toast.success("Register successfull")
          navigate("/userDashboard");
        }
      } catch (error) {
        console.error(error);
        toast.error("Error in register, please try again")
      }finally{
        setLoading(false);
      }
    }else{
      toast.error("Invalid Otp")
    }
  }


  return (
    <>
      {loading && <Loader fullscreen />}
      {
        showOtpVerificationPage
          ?
          <OTPForm email={email} onVerify={otpVerification} onResend={generateOtp} /> :
          <div className="bg-muted flex min-h-svh flex-col items-center justify-center p-6 md:p-10">
            <div className="w-full max-w-sm md:max-w-4xl">
              <div className={cn("flex flex-col gap-6", className)} {...props}>
                <Card className="overflow-hidden p-0">
                  <CardContent className="grid p-0 md:grid-cols-2">
                    <form className="p-6 md:p-8" onSubmit={registerHandler}>
                      <FieldGroup>
                        <div className="flex flex-col items-center gap-2 text-center">
                          <h1 className="text-2xl font-bold">Create your account</h1>
                          <p className="text-muted-foreground text-sm text-balance">
                            Enter your email below to create your account
                          </p>
                        </div>
                        <Field>
                          <FieldLabel htmlFor="email">Email</FieldLabel>
                          <Input
                            id="email"
                            type="email"
                            placeholder="m@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                          />
                          <FieldDescription>
                            We&apos;ll use this to contact you. We will not share your
                            email with anyone else.
                          </FieldDescription>
                        </Field>
                        <Field>
                          <Field className="grid grid-cols-2 gap-4">
                            <Field>
                              <FieldLabel htmlFor="password">Password</FieldLabel>
                              <Input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                              />
                            </Field>
                            <Field>
                              <FieldLabel htmlFor="confirm-password">
                                Confirm Password
                              </FieldLabel>
                              <Input
                                id="confirm-password"
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                              />
                            </Field>
                          </Field>
                          <FieldDescription>
                            Must be at least 8 characters long.
                          </FieldDescription>
                        </Field>
                        <Field>
                          <Button type="submit">Create Account</Button>
                        </Field>
                        <FieldDescription className="text-center">
                          Already have an account?{" "}
                          <span
                            onClick={loginClickHandler}
                            className="text-neutral-400 hover:underline cursor-pointer"
                          >
                            Sign in
                          </span>
                        </FieldDescription>
                      </FieldGroup>
                    </form>
                    <div className="bg-muted relative hidden md:block">
                      <img
                        src={aiTourGuideImage3}
                        alt="Image"
                        className="absolute inset-0 h-full w-full object-cover dark:brightness-[1] dark:grayscale"
                      />
                    </div>
                  </CardContent>
                </Card>
                <FieldDescription className="px-6 text-center">
                  Your Smart Companion for Every Journey.
                </FieldDescription>
              </div>
            </div>
          </div>
      }
    </>
  )
}
