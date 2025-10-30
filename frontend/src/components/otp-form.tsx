import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import { useState, type ComponentProps, type FormEvent } from "react"
import aiTourGuideImage4 from "@/assets/aiTourGuide_image4.png";

interface OTPFormProps extends ComponentProps<"div"> {
  email: string;
  onVerify: (otp: string) => void;
  onResend: () => void;
}

export function OTPForm({
  className,
  email,
  onVerify,
  onResend,
  ...props
}: OTPFormProps) {
  const [otp, setOtp] = useState("");
  const otpVerification = async (event: FormEvent) => {
    event.preventDefault();
    onVerify(otp);
  };
  const resendHandler= () =>{
    onResend();
  }
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm md:max-w-3xl">
        <div
          className={cn("flex flex-col gap-6 md:min-h-[450px]", className)}
          {...props}
        >
          <Card className="flex-1 overflow-hidden p-0">
            <CardContent className="grid flex-1 p-0 md:grid-cols-2">
              <form className="flex flex-col items-center justify-center p-6 md:p-8" onSubmit={otpVerification}>
                <FieldGroup>
                  <Field className="items-center text-center">
                    <h1 className="text-2xl font-bold">Enter verification code</h1>
                    <p className="text-muted-foreground text-sm text-balance">
                      We sent a 6-digit code to your {email}
                    </p>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="otp" className="sr-only">
                      Verification code
                    </FieldLabel>
                    <InputOTP
                      maxLength={6}
                      id="otp"
                      required
                      containerClassName="gap-4"
                      value={otp}
                      onChange={(value) => setOtp(value)}
                    >
                      <InputOTPGroup>
                        <InputOTPSlot index={0} />
                        <InputOTPSlot index={1} />
                        <InputOTPSlot index={2} />
                      </InputOTPGroup>
                      <InputOTPSeparator />
                      <InputOTPGroup>
                        <InputOTPSlot index={3} />
                        <InputOTPSlot index={4} />
                        <InputOTPSlot index={5} />
                      </InputOTPGroup>
                    </InputOTP>
                    <FieldDescription className="text-center">
                      Enter the 6-digit code sent to your email.
                    </FieldDescription>
                  </Field>
                  <Field>
                    <Button type="submit">Verify</Button>

                    <FieldDescription className="text-center">
                    Didn&apos;t receive the code?{" "}
                    <span
                      onClick={resendHandler}
                      className="text-white hover:underline cursor-pointer"
                    >
                      Resend Otp
                    </span>
                  </FieldDescription>

                  </Field>
                </FieldGroup>
              </form>
              <div className="bg-muted relative hidden md:block">
                <img
                  src={aiTourGuideImage4}
                  alt="Image"
                  className="absolute inset-0 h-full w-full object-cover dark:brightness-[1] dark:grayscale"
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
