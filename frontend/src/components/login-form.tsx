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

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const navigate= useNavigate();
  const isAdmin = false;

  const onClickRegister= () =>{
    navigate("/register")
  }

  const loginHandler = (event: React.FormEvent) =>{
    event.preventDefault(); 
    toast.success("Your are successfully logged in")
    if(!isAdmin){
      navigate("/userDashboard")
    }else{
      navigate("/adminDashboard")
    }
  }

  const forgotPasswordHandler = () =>{
    toast.success("Otp sent to your verified email!")
    navigate("/otpVerification")
  }

  return (
    <div className="bg-muted flex min-h-svh flex-col items-center justify-center p-6 md:p-10">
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
                      placeholder="m@example.com"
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
                    <Input id="password" type="password" required />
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
                  src="/placeholder.svg"
                  alt="Image"
                  className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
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

  )
}
