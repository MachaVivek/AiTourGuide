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
import { toast } from "sonner"
import { useNavigate, useLocation } from "react-router-dom"
import { useState, useEffect, type FormEvent } from "react"
import aiTourGuideImage2 from "@/assets/aiTourGuide_image2.png";
import Loader from "./Loader";
import { axiosInstance } from "@/apis/axios"
import axios from "axios"

export default function ForgotPassword({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const navigate= useNavigate()
  const location = useLocation();
  const email = location.state?.email;

  const [password, setPassword]= useState("")
  const [confirmPassword, setConfirmPassword]= useState("");
  const [loading, setLoading] = useState<boolean>(false);

  // Redirect to login if accessed directly without OTP verification
  useEffect(() => {
    if (!email) {
      toast.error("Unauthorized access. Please verify OTP first.");
      navigate("/login", { replace: true });
    }
  }, [email, navigate]);

  if (!email) {
    return null; // Return null to prevent flashing the form before redirect
  }

  const changePasswordHandler = async (event: FormEvent) => {
    event.preventDefault();
    if (!email) {
      toast.error("Session expired or missing email. Please request OTP again.");
      navigate("/login", { replace: true });
      return;
    }
    if(password !== confirmPassword){
      toast.error("Password and Confirm password is not matching");
      return;
    }
    
    setLoading(true);
    try {
      const response = await axiosInstance.post("/users/update-password", {
        email: email,
        newPassword: password
      });

      if (response.data.message === "Password updated successfully") {
        toast.success("Password updated successfully! Please login.");
        navigate("/login");
      }
    } catch (error) {
      let message = "Failed to update password. Please try again.";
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
      <div className="bg-muted flex min-h-svh flex-col items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-sm md:max-w-4xl">
          <div className={cn("flex flex-col gap-6", className)} {...props}>
            <Card className="overflow-hidden p-0">
            <CardContent className="grid p-0 md:grid-cols-2">
              <form className="p-6 md:p-8" onSubmit={changePasswordHandler}>
                <FieldGroup>
                  <div className="flex flex-col items-center gap-2 text-center">
                    <h1 className="text-2xl font-bold">Change Password</h1>
                  </div>
                  <Field>
                    <div className="flex items-center">
                      <FieldLabel htmlFor="password">Password</FieldLabel>
                     
                    </div>
                    <Input id="password" type="password" value={password} onChange={(e)=> setPassword(e.target.value)} required />
                  </Field>
                  <Field>
                        <FieldLabel htmlFor="confirm-password">
                          Confirm Password
                        </FieldLabel>
                        <Input id="confirm-password" type="password"  value={confirmPassword} onChange={(e)=> setConfirmPassword(e.target.value)} required />
                      </Field>
                  <Field>
                  <FieldDescription>
                      Must be at least 8 characters long.
                    </FieldDescription>
                    <Button type="submit">Change password</Button>
                  </Field>
                </FieldGroup>
              </form>
              <div className="bg-muted relative hidden md:block">
                <img
                  src={aiTourGuideImage2}
                  alt="Image"
                  className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.5] dark:grayscale"
                />
              </div>
            </CardContent>
          </Card>
          <FieldDescription className="px-6 text-center">
            Ai tour guide with you then no worries about your journey
          </FieldDescription>
        </div>
        </div>
      </div>
    </>
  )
}
