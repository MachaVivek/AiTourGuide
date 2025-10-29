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
import { useNavigate } from "react-router-dom"
import type { FormEvent } from "react"

export default function ForgotPassword({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const navigate= useNavigate()
  const changePasswordHandler = (event: FormEvent) => {
    event.preventDefault();
    if("1"=="1"){
      toast.success("Password changed successfully")
      navigate("/login")
    }else{
      toast.error("Error in changing password")
    }
  }
  return (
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
                    <Input id="password" type="password" required />
                  </Field>
                  <Field>
                        <FieldLabel htmlFor="confirm-password">
                          Confirm Password
                        </FieldLabel>
                        <Input id="confirm-password" type="password" required />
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
