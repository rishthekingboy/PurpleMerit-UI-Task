"use client";

import * as React from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Eye,
  EyeOff,
  Mail,
  Plus,
  Smartphone,
  User,
} from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { cn } from "cn";
import { AppleIcon, GoogleIcon } from "@/components/auth/social-icons";
import { PhotoCropStep } from "@/components/auth/photo-crop-step";
import {
  extractIndianPhoneDigits,
  formatIndianPhone,
  getUsernameSuggestions,
  isExistingAccountEmail,
  isIncorrectDemoPassword,
  isInvalidDemoOtp,
  isStrongPassword,
  isTakenUsername,
  isValidEmail,
  isValidIndianPhoneDigits,
  sanitizeUsername,
  validateAvatarFile,
} from "@/lib/auth-validation";

export type AuthStep =
  | "email"
  | "password"
  | "create-password"
  | "forgot-password"
  | "check-inbox"
  | "phone"
  | "otp"
  | "profile"
  | "crop-photo";

export interface CreatorProfileData {
  firstName: string;
  lastName: string;
  username: string;
  avatarUrl: string | null;
  email?: string;
  phone?: string;
}

interface CreatorAuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCompleteProfile: (profile: CreatorProfileData) => void;
  onLoginSuccess?: (payload: { email: string }) => void;
}

function formatTimer(seconds: number) {
  const mins = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const secs = (seconds % 60).toString().padStart(2, "0");
  return `${mins}:${secs}`;
}

function InlineFieldError({
  message,
  centered = false,
  className,
}: {
  message: string;
  centered?: boolean;
  className?: string;
}) {
  return (
    <p
      role="alert"
      className={cn(
        "mt-2 flex items-center gap-1.5 text-[11.5px] leading-[1.35] text-[#DC4C46]",
        centered && "justify-center text-center",
        className
      )}
    >
      <AlertTriangle className="size-3.5 shrink-0 stroke-[1.75]" />
      <span>{message}</span>
    </p>
  );
}

export function CreatorAuthModal({
  open,
  onOpenChange,
  onCompleteProfile,
  onLoginSuccess,
}: CreatorAuthModalProps) {
  const [step, setStep] = React.useState<AuthStep>("email");

  // Email & Password state
  const [email, setEmail] = React.useState("");
  const [emailError, setEmailError] = React.useState<string | null>(null);
  const [password, setPassword] = React.useState("");
  const [passwordError, setPasswordError] = React.useState<string | null>(null);
  const [showPassword, setShowPassword] = React.useState(false);
  const [resetResent, setResetResent] = React.useState(false);

  // Create Password (3c New Account) state
  const [newPassword, setNewPassword] = React.useState("");
  const [newPasswordTouched, setNewPasswordTouched] = React.useState(false);
  const [showNewPassword, setShowNewPassword] = React.useState(false);

  // Phone & OTP state
  const [phoneDigits, setPhoneDigits] = React.useState("");
  const [phoneError, setPhoneError] = React.useState<string | null>(null);
  const [otp, setOtp] = React.useState<string[]>(["", "", "", "", "", ""]);
  const [otpError, setOtpError] = React.useState<string | null>(null);
  const [resendSeconds, setResendSeconds] = React.useState(30);

  // Profile Completion & Photo Crop state
  const [firstName, setFirstName] = React.useState("");
  const [lastName, setLastName] = React.useState("");
  const [username, setUsername] = React.useState("");
  const [usernameError, setUsernameError] = React.useState<string | null>(null);
  const [avatarError, setAvatarError] = React.useState<string | null>(null);
  const [rawPhotoUrl, setRawPhotoUrl] = React.useState<string | null>(null);
  const [photoUploadFailed, setPhotoUploadFailed] = React.useState(false);
  const [croppedPhotoUrl, setCroppedPhotoUrl] = React.useState<string | null>(
    null
  );

  const emailInputRef = React.useRef<HTMLInputElement>(null);
  const passwordInputRef = React.useRef<HTMLInputElement>(null);
  const newPasswordInputRef = React.useRef<HTMLInputElement>(null);
  const phoneInputRef = React.useRef<HTMLInputElement>(null);
  const otpRefs = React.useRef<Array<HTMLInputElement | null>>([]);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const formattedPhone = formatIndianPhone(phoneDigits);
  const hasEmailInput = email.trim().length > 0;
  const hasPasswordInput = password.length > 0;
  const hasPhoneInput = phoneDigits.length > 0;
  const isOtpFilled = otp.every((d) => d.length === 1);

  const isNewPasswordStrong = isStrongPassword(newPassword);
  const showWeakPasswordError =
    newPassword.length > 0 && newPasswordTouched && !isNewPasswordStrong;

  const sanitizedUsername = sanitizeUsername(username);
  const isProfileTextFilled =
    firstName.trim().length > 0 &&
    lastName.trim().length > 0 &&
    sanitizedUsername.length > 0;

  // Reset form state cleanly whenever modal is closed
  React.useEffect(() => {
    if (!open) {
      const id = window.setTimeout(() => {
        setStep("email");
        setEmail("");
        setEmailError(null);
        setPassword("");
        setPasswordError(null);
        setShowPassword(false);
        setResetResent(false);
        setNewPassword("");
        setNewPasswordTouched(false);
        setShowNewPassword(false);
        setPhoneDigits("");
        setPhoneError(null);
        setOtp(["", "", "", "", "", ""]);
        setOtpError(null);
        setResendSeconds(30);
        setFirstName("");
        setLastName("");
        setUsername("");
        setUsernameError(null);
        setAvatarError(null);
        setRawPhotoUrl(null);
        setPhotoUploadFailed(false);
        setCroppedPhotoUrl(null);
      }, 150);
      return () => window.clearTimeout(id);
    }
  }, [open]);

  // Auto-focus relevant input on step transition
  React.useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => {
      if (step === "email") emailInputRef.current?.focus();
      else if (step === "password") passwordInputRef.current?.focus();
      else if (step === "create-password") newPasswordInputRef.current?.focus();
      else if (step === "phone") phoneInputRef.current?.focus();
      else if (step === "otp") otpRefs.current[0]?.focus();
    }, 30);
    return () => window.clearTimeout(id);
  }, [open, step]);

  // 30-second resend countdown on OTP step
  React.useEffect(() => {
    if (step !== "otp" || resendSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setResendSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [step, resendSeconds]);

  function handleEmailContinue(e: React.FormEvent) {
    e.preventDefault();
    if (!hasEmailInput) return;

    if (!isValidEmail(email)) {
      setEmailError("Please enter a valid email address.");
      return;
    }

    setEmailError(null);
    setPassword("");
    setPasswordError(null);
    setNewPassword("");
    setNewPasswordTouched(false);

    if (isExistingAccountEmail(email)) {
      setStep("password");
    } else {
      setStep("create-password");
    }
  }

  function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!hasPasswordInput) return;

    if (isIncorrectDemoPassword(password)) {
      setPasswordError("Incorrect password. Try again or reset it.");
      return;
    }

    setPasswordError(null);
    onLoginSuccess?.({ email: email.trim() });
    setStep("profile");
  }

  function handleCreatePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    setNewPasswordTouched(true);
    if (!isNewPasswordStrong) return;
    setStep("profile");
  }

  function handleBackToEmail() {
    setPassword("");
    setPasswordError(null);
    setShowPassword(false);
    setNewPassword("");
    setNewPasswordTouched(false);
    setShowNewPassword(false);
    setStep("email");
  }

  function handlePhoneChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value;
    // Allow clearing when user backspaces into "+91"
    if (raw.replace(/\D/g, "") === "91" && phoneDigits.length <= 1) {
      setPhoneDigits("");
      setPhoneError(null);
      return;
    }
    const nextDigits = extractIndianPhoneDigits(raw);
    setPhoneDigits(nextDigits);
    if (phoneError) setPhoneError(null);
  }

  function handlePhoneContinue(e: React.FormEvent) {
    e.preventDefault();
    if (!hasPhoneInput) return;

    if (!isValidIndianPhoneDigits(phoneDigits)) {
      setPhoneError("Please enter a valid 10-digit mobile number.");
      return;
    }

    setPhoneError(null);
    setOtp(["", "", "", "", "", ""]);
    setOtpError(null);
    setResendSeconds(30);
    setStep("otp");
  }

  function handleOtpChange(index: number, value: string) {
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = [...otp];
    next[index] = digit;
    setOtp(next);
    if (otpError) setOtpError(null);
    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  }

  function handleOtpKeyDown(
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowLeft" && index > 0) {
      otpRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  }

  function handleOtpPaste(e: React.ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();
    const digits = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6)
      .split("");
    if (digits.length === 0) return;
    const next = ["", "", "", "", "", ""];
    digits.forEach((d, i) => {
      next[i] = d;
    });
    setOtp(next);
    if (otpError) setOtpError(null);
    const focusIdx = Math.min(digits.length, 5);
    otpRefs.current[focusIdx]?.focus();
  }

  function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    if (!isOtpFilled) return;

    const code = otp.join("");
    if (isInvalidDemoOtp(code)) {
      setOtpError("That code didn't match. Try again.");
      return;
    }

    setOtpError(null);
    setStep("profile");
  }

  function handlePhotoFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const fileError = validateAvatarFile(file);
    if (fileError) {
      setAvatarError(fileError);
      return;
    }

    setAvatarError(null);
    const shouldSimulateFailure =
      (typeof navigator !== "undefined" && !navigator.onLine) ||
      file.name.toLowerCase().includes("fail");

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setRawPhotoUrl(reader.result);
        setPhotoUploadFailed(shouldSimulateFailure);
        setStep("crop-photo");
      }
    };
    reader.onerror = () => {
      setRawPhotoUrl("");
      setPhotoUploadFailed(true);
      setStep("crop-photo");
    };
    reader.readAsDataURL(file);
  }

  function handleProfileSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isProfileTextFilled) return;

    let hasError = false;

    if (!croppedPhotoUrl) {
      setAvatarError("A profile photo is required");
      hasError = true;
    }

    if (isTakenUsername(username)) {
      setUsernameError("This username is already taken.");
      hasError = true;
    }

    if (hasError) return;

    onCompleteProfile({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      username: sanitizedUsername,
      avatarUrl: croppedPhotoUrl,
      email: email.trim() || undefined,
      phone: formattedPhone || undefined,
    });
  }

  const usernameSuggestions = React.useMemo(
    () => getUsernameSuggestions(firstName, lastName, username),
    [firstName, lastName, username]
  );

  const isProfileBlockedByAvatarError = Boolean(avatarError);

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          className={cn(
            "fixed inset-0 z-50 bg-white/70 backdrop-blur-[5px]",
            "data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 duration-150"
          )}
        />

        <DialogPrimitive.Content
          className={cn(
            "fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-[436px] -translate-x-1/2 -translate-y-1/2",
            "rounded-[20px] border border-[#EFEFF1] bg-white shadow-[0_12px_40px_rgba(0,0,0,0.08)] outline-none",
            "data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 duration-150"
          )}
        >
          <DialogPrimitive.Title className="sr-only">
            Creators.app Authentication
          </DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">
            Sign in, verify your account, or complete your creator profile.
          </DialogPrimitive.Description>

          {/* Hidden file input for profile photo upload */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg"
            className="hidden"
            onChange={handlePhotoFileChange}
          />

          {/* 3a — Sign In or Sign Up (Creator) via Email */}
          {step === "email" && (
            <div>
              <div className="px-8 pt-9 pb-6 sm:px-9">
                <div className="flex justify-center">
                  <div
                    className="figma-avatar-placeholder size-14 rounded-full"
                    aria-hidden="true"
                  />
                </div>

                <div className="mt-4 text-center">
                  <h2 className="text-[19px] leading-[1.3] font-semibold tracking-[-0.015em] text-[#18181B]">
                    Welcome to Creators.app
                  </h2>
                  <p className="mt-1.5 text-[13.5px] leading-[1.4] text-[#71717A]">
                    Please sign in or sign up below.
                  </p>
                </div>

                <form onSubmit={handleEmailContinue} noValidate className="mt-7">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="creator-email"
                      className="text-[13px] font-semibold text-[#18181B]"
                    >
                      Email
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setEmailError(null);
                        setStep("phone");
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-medium text-[#52525B] transition-colors hover:text-[#18181B]"
                    >
                      <Smartphone className="size-3.5 stroke-[1.75]" />
                      <span>Use Mobile Number</span>
                    </button>
                  </div>

                  <input
                    ref={emailInputRef}
                    id="creator-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError(null);
                    }}
                    placeholder="you@example.com"
                    aria-invalid={Boolean(emailError)}
                    className={cn(
                      "mt-2 h-11 w-full rounded-[10px] border bg-white px-3.5 text-[14px] text-[#18181B]",
                      "placeholder:text-[#A1A1AA] transition-colors outline-none",
                      emailError
                        ? "border-[#DC4C46] focus:border-[#DC4C46] focus:ring-2 focus:ring-[#DC4C46]/15"
                        : "border-[#E4E4E7] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/10"
                    )}
                  />

                  {emailError && <InlineFieldError message={emailError} />}

                  <button
                    type="submit"
                    disabled={!hasEmailInput}
                    className={cn(
                      "mt-4 h-11 w-full rounded-[10px] text-[14px] font-medium transition-colors",
                      hasEmailInput
                        ? "cursor-pointer bg-[#141416] text-white hover:bg-[#262629]"
                        : "cursor-not-allowed bg-[#E5E5E7] text-[#A1A1AA]"
                    )}
                  >
                    Continue with Email
                  </button>
                </form>
              </div>

              <div className="h-px w-full bg-[#F0F0F2]" />

              <div className="flex flex-col gap-2.5 px-8 pt-6 pb-8 sm:px-9">
                <button
                  type="button"
                  onClick={() => setStep("profile")}
                  className="flex h-[42px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-[10px] border border-[#E5E5E7] bg-[#F9F9FA] text-[13.5px] font-medium text-[#18181B] transition-colors hover:bg-[#F2F2F4]"
                >
                  <GoogleIcon className="size-[17px]" />
                  <span>Sign in with Google</span>
                </button>

                <button
                  type="button"
                  onClick={() => setStep("profile")}
                  className="flex h-[42px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-[10px] border border-[#E5E5E7] bg-[#F9F9FA] text-[13.5px] font-medium text-[#18181B] transition-colors hover:bg-[#F2F2F4]"
                >
                  <AppleIcon className="size-[17px]" />
                  <span>Sign in with Apple</span>
                </button>
              </div>
            </div>
          )}

          {/* 3a — Sign In or Sign Up via Phone (Creator) */}
          {step === "phone" && (
            <div className="px-8 pt-9 pb-8 sm:px-9">
              <div className="flex justify-center">
                <div
                  className="figma-avatar-placeholder size-14 rounded-full"
                  aria-hidden="true"
                />
              </div>

              <div className="mt-4 text-center">
                <h2 className="text-[19px] leading-[1.3] font-semibold tracking-[-0.015em] text-[#18181B]">
                  Welcome to Creators.app
                </h2>
                <p className="mt-1.5 text-[13.5px] leading-[1.4] text-[#71717A]">
                  Please sign in or sign up below.
                </p>
              </div>

              <form onSubmit={handlePhoneContinue} noValidate className="mt-7">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="creator-phone"
                    className="text-[13px] font-semibold text-[#18181B]"
                  >
                    Mobile number
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setPhoneError(null);
                      setStep("email");
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-medium text-[#52525B] transition-colors hover:text-[#18181B]"
                  >
                    <Mail className="size-3.5 stroke-[1.75]" />
                    <span>Use Email</span>
                  </button>
                </div>

                <input
                  ref={phoneInputRef}
                  id="creator-phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  value={formattedPhone}
                  onChange={handlePhoneChange}
                  placeholder="+91 00000 00000"
                  aria-invalid={Boolean(phoneError)}
                  className={cn(
                    "mt-2 h-11 w-full rounded-[10px] border bg-white px-3.5 text-[14px] text-[#18181B] tabular-nums",
                    "placeholder:text-[#A1A1AA] transition-colors outline-none",
                    phoneError
                      ? "border-[#DC4C46] focus:border-[#DC4C46] focus:ring-2 focus:ring-[#DC4C46]/15"
                      : "border-[#E4E4E7] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/10"
                  )}
                />

                {phoneError && <InlineFieldError message={phoneError} />}

                <button
                  type="submit"
                  disabled={!hasPhoneInput}
                  className={cn(
                    "mt-4 h-11 w-full rounded-[10px] text-[14px] font-medium transition-colors",
                    hasPhoneInput
                      ? "cursor-pointer bg-[#141416] text-white hover:bg-[#262629]"
                      : "cursor-not-allowed bg-[#E5E5E7] text-[#A1A1AA]"
                  )}
                >
                  Send Code
                </button>
              </form>
            </div>
          )}

          {/* 3e — OTP Verification (with Incorrect Code error state) */}
          {step === "otp" && (
            <div className="px-8 pt-7 pb-8 sm:px-9">
              <button
                type="button"
                onClick={() => {
                  setOtpError(null);
                  setStep("phone");
                }}
                aria-label="Back to mobile number"
                className="-ml-1 inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-[#52525B] transition-colors hover:bg-[#F4F4F5] hover:text-[#18181B]"
              >
                <ArrowLeft className="size-4 stroke-[1.75]" />
              </button>

              <div className="mt-4">
                <h2 className="text-[16px] leading-[1.35] font-semibold tracking-[-0.01em] text-[#18181B]">
                  Enter verification code
                </h2>
                <p className="mt-1 text-[13px] leading-[1.45] text-[#71717A]">
                  We sent a 6-digit code to {formattedPhone}.
                </p>
              </div>

              <form onSubmit={handleVerifyOtp} className="mt-5">
                <div className="grid grid-cols-6 gap-2.5">
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      ref={(el) => {
                        otpRefs.current[index] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      autoComplete={index === 0 ? "one-time-code" : "off"}
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                      onPaste={handleOtpPaste}
                      aria-label={`Verification digit ${index + 1}`}
                      aria-invalid={Boolean(otpError)}
                      className={cn(
                        "h-12 w-full rounded-[10px] border bg-white text-center text-[17px] font-medium text-[#18181B] transition-colors outline-none",
                        otpError
                          ? "border-[#DC4C46] focus:border-[#DC4C46] focus:ring-2 focus:ring-[#DC4C46]/15"
                          : "border-[#E4E4E7] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/10"
                      )}
                    />
                  ))}
                </div>

                {otpError && (
                  <InlineFieldError message={otpError} className="mt-2.5" />
                )}

                <div className="mt-5 text-center text-[12px] text-[#71717A]">
                  <span>Didn&apos;t get a code? </span>
                  {resendSeconds > 0 ? (
                    <span className="font-medium text-[#3F3F46]">
                      Resend in {formatTimer(resendSeconds)}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setOtpError(null);
                        setResendSeconds(30);
                      }}
                      className="cursor-pointer font-semibold text-[#18181B] hover:underline"
                    >
                      Resend
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={!isOtpFilled}
                  className={cn(
                    "mt-5 h-11 w-full rounded-[10px] text-[14px] font-medium transition-colors",
                    isOtpFilled
                      ? "cursor-pointer bg-[#141416] text-white hover:bg-[#262629]"
                      : "cursor-not-allowed bg-[#E5E5E7] text-[#A1A1AA]"
                  )}
                >
                  Verify
                </button>
              </form>
            </div>
          )}

          {/* 3b — Continue with Email (Existing Account + Incorrect Password Error) */}
          {step === "password" && (
            <div className="px-8 pt-7 pb-8 sm:px-9">
              <button
                type="button"
                onClick={handleBackToEmail}
                aria-label="Back to email"
                className="-ml-1 inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-[#52525B] transition-colors hover:bg-[#F4F4F5] hover:text-[#18181B]"
              >
                <ArrowLeft className="size-4 stroke-[1.75]" />
              </button>

              <div className="mt-4 flex items-center justify-between rounded-[10px] bg-[#F1F0EB] px-4 py-3">
                <span className="truncate pr-3 text-[13.5px] font-normal text-[#3F3F46]">
                  {email.trim()}
                </span>
                <button
                  type="button"
                  onClick={handleBackToEmail}
                  className="shrink-0 cursor-pointer text-[13px] font-semibold text-[#18181B] transition-opacity hover:opacity-75"
                >
                  Edit
                </button>
              </div>

              <div className="mt-6">
                <h2 className="text-[16px] leading-[1.35] font-semibold tracking-[-0.01em] text-[#18181B]">
                  Enter your password
                </h2>
                <p className="mt-1 text-[13px] leading-[1.45] text-[#71717A]">
                  Welcome back! Enter your password to continue.
                </p>
              </div>

              <form onSubmit={handlePasswordSubmit} className="mt-4">
                <div className="relative">
                  <input
                    ref={passwordInputRef}
                    id="creator-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (passwordError) setPasswordError(null);
                    }}
                    placeholder="Enter your password"
                    aria-invalid={Boolean(passwordError)}
                    className={cn(
                      "h-11 w-full rounded-[10px] border bg-white pr-11 pl-3.5 text-[14px] text-[#18181B]",
                      "placeholder:text-[#A1A1AA] transition-colors outline-none",
                      passwordError
                        ? "border-[#DC4C46] focus:border-[#DC4C46] focus:ring-2 focus:ring-[#DC4C46]/15"
                        : "border-[#E4E4E7] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/10"
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[#52525B] transition-colors hover:text-[#18181B]"
                  >
                    {showPassword ? (
                      <EyeOff className="size-[17px] stroke-[1.75]" />
                    ) : (
                      <Eye className="size-[17px] stroke-[1.75]" />
                    )}
                  </button>
                </div>

                {passwordError && <InlineFieldError message={passwordError} />}

                <div className="mt-2.5 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setResetResent(false);
                      setStep("forgot-password");
                    }}
                    className="cursor-pointer text-[12.5px] font-semibold text-[#18181B] transition-opacity hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={!hasPasswordInput}
                  className={cn(
                    "mt-5 h-11 w-full rounded-[10px] text-[14px] font-medium transition-colors",
                    hasPasswordInput
                      ? "cursor-pointer bg-[#141416] text-white hover:bg-[#262629]"
                      : "cursor-not-allowed bg-[#E5E5E7] text-[#A1A1AA]"
                  )}
                >
                  Log In
                </button>
              </form>
            </div>
          )}

          {/* 3c — Continue with Email (New Account — Create Password + Weak Password Fallback) */}
          {step === "create-password" && (
            <div className="px-8 pt-7 pb-8 sm:px-9">
              <button
                type="button"
                onClick={handleBackToEmail}
                aria-label="Back to email"
                className="-ml-1 inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-[#52525B] transition-colors hover:bg-[#F4F4F5] hover:text-[#18181B]"
              >
                <ArrowLeft className="size-4 stroke-[1.75]" />
              </button>

              <div className="mt-4 flex items-center justify-between rounded-[10px] bg-[#F1F0EB] px-4 py-3">
                <span className="truncate pr-3 text-[13.5px] font-normal text-[#3F3F46]">
                  {email.trim()}
                </span>
                <button
                  type="button"
                  onClick={handleBackToEmail}
                  className="shrink-0 cursor-pointer text-[13px] font-semibold text-[#18181B] transition-opacity hover:opacity-75"
                >
                  Edit
                </button>
              </div>

              <div className="mt-6">
                <h2 className="text-[16px] leading-[1.35] font-semibold tracking-[-0.01em] text-[#18181B]">
                  Create a password
                </h2>
                <p className="mt-1 text-[13px] leading-[1.45] text-[#71717A]">
                  You&apos;re creating a new Creators.app account.
                </p>
              </div>

              <form onSubmit={handleCreatePasswordSubmit} className="mt-4">
                <div className="relative">
                  <input
                    ref={newPasswordInputRef}
                    id="creator-new-password"
                    type={showNewPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      if (!newPasswordTouched) setNewPasswordTouched(true);
                    }}
                    placeholder="Create a password"
                    aria-invalid={showWeakPasswordError}
                    className={cn(
                      "h-11 w-full rounded-[10px] border bg-white pr-11 pl-3.5 text-[14px] text-[#18181B]",
                      "placeholder:text-[#A1A1AA] transition-colors outline-none",
                      showWeakPasswordError
                        ? "border-[#DC4C46] focus:border-[#DC4C46] focus:ring-2 focus:ring-[#DC4C46]/15"
                        : "border-[#E4E4E7] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/10"
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    aria-label={
                      showNewPassword ? "Hide password" : "Show password"
                    }
                    className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[#52525B] transition-colors hover:text-[#18181B]"
                  >
                    {showNewPassword ? (
                      <EyeOff className="size-[17px] stroke-[1.75]" />
                    ) : (
                      <Eye className="size-[17px] stroke-[1.75]" />
                    )}
                  </button>
                </div>

                {showWeakPasswordError && (
                  <InlineFieldError message="Password must be 8+ characters and include a letter, a number, and a symbol." />
                )}

                <button
                  type="submit"
                  disabled={!isNewPasswordStrong}
                  className={cn(
                    "mt-5 h-11 w-full rounded-[10px] text-[14px] font-medium transition-colors",
                    isNewPasswordStrong
                      ? "cursor-pointer bg-[#141416] text-white hover:bg-[#262629]"
                      : "cursor-not-allowed bg-[#E5E5E7] text-[#A1A1AA]"
                  )}
                >
                  Create Account
                </button>
              </form>
            </div>
          )}

          {/* 3b-recovery-1 — Reset Password (Request) */}
          {step === "forgot-password" && (
            <div className="px-8 pt-7 pb-8 sm:px-9">
              <button
                type="button"
                onClick={() => setStep("password")}
                aria-label="Back to password"
                className="-ml-1 inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-[#52525B] transition-colors hover:bg-[#F4F4F5] hover:text-[#18181B]"
              >
                <ArrowLeft className="size-4 stroke-[1.75]" />
              </button>

              <div className="mt-4 flex items-center justify-between rounded-[10px] bg-[#F1F0EB] px-4 py-3">
                <span className="truncate pr-3 text-[13.5px] font-normal text-[#3F3F46]">
                  {email.trim()}
                </span>
                <button
                  type="button"
                  onClick={handleBackToEmail}
                  className="shrink-0 cursor-pointer text-[13px] font-semibold text-[#18181B] transition-opacity hover:opacity-75"
                >
                  Edit
                </button>
              </div>

              <div className="mt-6">
                <h2 className="text-[16px] leading-[1.35] font-semibold tracking-[-0.01em] text-[#18181B]">
                  Reset your password
                </h2>
                <p className="mt-1 text-[13px] leading-[1.45] text-[#71717A]">
                  We&apos;ll send a reset link to the email above.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setResetResent(false);
                  setStep("check-inbox");
                }}
                className="mt-5 h-11 w-full cursor-pointer rounded-[10px] bg-[#141416] text-[14px] font-medium text-white transition-colors hover:bg-[#262629]"
              >
                Send Reset Link
              </button>
            </div>
          )}

          {/* 3b-recovery-2 — Check Your Inbox */}
          {step === "check-inbox" && (
            <div className="px-8 pt-7 pb-8 sm:px-9">
              <button
                type="button"
                onClick={() => setStep("forgot-password")}
                aria-label="Back to reset password"
                className="-ml-1 inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-[#52525B] transition-colors hover:bg-[#F4F4F5] hover:text-[#18181B]"
              >
                <ArrowLeft className="size-4 stroke-[1.75]" />
              </button>

              <div className="mt-4 flex items-center justify-between rounded-[10px] bg-[#F1F0EB] px-4 py-3">
                <span className="truncate pr-3 text-[13.5px] font-normal text-[#3F3F46]">
                  {email.trim()}
                </span>
                <button
                  type="button"
                  onClick={handleBackToEmail}
                  className="shrink-0 cursor-pointer text-[13px] font-semibold text-[#18181B] transition-opacity hover:opacity-75"
                >
                  Edit
                </button>
              </div>

              <div className="mt-6">
                <h2 className="text-[16px] leading-[1.35] font-semibold tracking-[-0.01em] text-[#18181B]">
                  Check your inbox
                </h2>
                <p className="mt-1 text-[13px] leading-[1.45] text-[#71717A]">
                  We&apos;ve sent a password reset link to {email.trim()}.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setStep("password")}
                className="mt-5 h-11 w-full cursor-pointer rounded-[10px] bg-[#141416] text-[14px] font-medium text-white transition-colors hover:bg-[#262629]"
              >
                Back to Log In
              </button>

              <p className="mt-4 text-[12px] text-[#71717A]">
                {resetResent ? (
                  <span className="font-medium text-[#18181B]">
                    Reset link resent to {email.trim()}.
                  </span>
                ) : (
                  <>
                    Didn&apos;t get it?{" "}
                    <button
                      type="button"
                      onClick={() => setResetResent(true)}
                      className="cursor-pointer font-semibold text-[#18181B] hover:underline"
                    >
                      Resend link
                    </button>
                  </>
                )}
              </p>
            </div>
          )}

          {/* 3f — Profile Completion (Creator) — PRO-001, PRO-002 & Error States */}
          {step === "profile" && (
            <div className="px-8 pt-9 pb-8 sm:px-9">
              <div className="text-center">
                <h2 className="text-[22px] leading-[1.25] font-bold tracking-[-0.02em] text-[#18181B]">
                  Complete your profile
                </h2>
                <p className="mt-1.5 text-[13px] text-[#71717A]">
                  This is how fans will see you.
                </p>
              </div>

              {/* Avatar Upload Trigger + Validation Ring */}
              <div className="mt-5 flex flex-col items-center">
                {croppedPhotoUrl ? (
                  <>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className={cn(
                        "group relative size-[76px] cursor-pointer overflow-hidden rounded-full border",
                        avatarError
                          ? "border-[1.5px] border-[#DC4C46]"
                          : "border-[#E4E4E7]"
                      )}
                      aria-label="Replace profile photo"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={croppedPhotoUrl}
                        alt="Profile photo"
                        className="size-full object-cover"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-2 cursor-pointer text-[12px] font-medium text-[#52525B] underline underline-offset-2 transition-colors hover:text-[#18181B]"
                    >
                      Replace Photo
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="Upload profile photo"
                    className={cn(
                      "group relative flex size-[76px] cursor-pointer items-center justify-center rounded-full bg-[#D9D9DC] transition-colors hover:bg-[#CFCFD4]",
                      avatarError && "ring-[1.5px] ring-[#DC4C46]"
                    )}
                  >
                    <User className="size-9 stroke-[1.5] text-[#71717A]" />
                    <span className="absolute right-0 bottom-0 flex size-6 items-center justify-center rounded-full border-2 border-white bg-[#27272A] text-white transition-transform group-hover:scale-105">
                      <Plus className="size-3.5 stroke-[2.25]" />
                    </span>
                  </button>
                )}

                {avatarError && (
                  <InlineFieldError
                    message={avatarError}
                    centered
                    className="mt-2.5"
                  />
                )}
              </div>

              <form onSubmit={handleProfileSubmit} className="mt-5">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="profile-first-name"
                      className="block text-[12px] font-medium text-[#52525B]"
                    >
                      First Name
                    </label>
                    <input
                      id="profile-first-name"
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="First name"
                      className={cn(
                        "mt-1.5 h-11 w-full rounded-[10px] border border-[#E4E4E7] bg-white px-3.5 text-[14px] text-[#18181B]",
                        "placeholder:text-[#A1A1AA] transition-colors outline-none",
                        "focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/10"
                      )}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="profile-last-name"
                      className="block text-[12px] font-medium text-[#52525B]"
                    >
                      Last Name
                    </label>
                    <input
                      id="profile-last-name"
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Last name"
                      className={cn(
                        "mt-1.5 h-11 w-full rounded-[10px] border border-[#E4E4E7] bg-white px-3.5 text-[14px] text-[#18181B]",
                        "placeholder:text-[#A1A1AA] transition-colors outline-none",
                        "focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/10"
                      )}
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label
                    htmlFor="profile-username"
                    className="block text-[12px] font-medium text-[#52525B]"
                  >
                    Username
                  </label>
                  <input
                    id="profile-username"
                    type="text"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      if (usernameError) setUsernameError(null);
                    }}
                    placeholder="Choose a username"
                    aria-invalid={Boolean(usernameError)}
                    className={cn(
                      "mt-1.5 h-11 w-full rounded-[10px] border bg-white px-3.5 text-[14px] text-[#18181B]",
                      "placeholder:text-[#A1A1AA] transition-colors outline-none",
                      usernameError
                        ? "border-[#DC4C46] focus:border-[#DC4C46] focus:ring-2 focus:ring-[#DC4C46]/15"
                        : "border-[#E4E4E7] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/10"
                    )}
                  />

                  {usernameError && (
                    <>
                      <InlineFieldError message={usernameError} />
                      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11.5px]">
                        <span className="text-[#71717A]">Try:</span>
                        {usernameSuggestions.map((suggestion) => (
                          <button
                            key={suggestion}
                            type="button"
                            onClick={() => {
                              setUsername(suggestion);
                              setUsernameError(null);
                            }}
                            className="cursor-pointer rounded-full bg-[#F1F0EC] px-2.5 py-0.5 text-[11px] font-medium text-[#3F3F46] transition-colors hover:bg-[#E5E4DE] hover:text-[#18181B]"
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>

                <p className="mt-4 text-center text-[12px] text-[#71717A]">
                  creators.app/{sanitizedUsername || "username"}
                </p>

                <button
                  type="submit"
                  disabled={!isProfileTextFilled || isProfileBlockedByAvatarError}
                  className={cn(
                    "mt-4 h-11 w-full rounded-[10px] text-[14px] font-medium transition-colors",
                    !isProfileTextFilled
                      ? "cursor-not-allowed bg-[#E5E5E7] text-[#A1A1AA]"
                      : isProfileBlockedByAvatarError
                        ? "cursor-not-allowed bg-[#8E8E93] text-white"
                        : croppedPhotoUrl
                          ? "cursor-pointer bg-[#5B2EFF] text-white hover:bg-[#4B22E0]"
                          : "cursor-pointer bg-[#141416] text-white hover:bg-[#262629]"
                  )}
                >
                  Continue
                </button>
              </form>
            </div>
          )}

          {/* 3f — Crop Photo (After Upload / Upload Failed) */}
          {step === "crop-photo" && rawPhotoUrl !== null && (
            <PhotoCropStep
              imageSrc={rawPhotoUrl}
              initialFailed={photoUploadFailed}
              onCancel={() => {
                setRawPhotoUrl(null);
                setPhotoUploadFailed(false);
                setStep("profile");
              }}
              onRetryUpload={() => {
                setPhotoUploadFailed(false);
                fileInputRef.current?.click();
              }}
              onSave={(croppedUrl) => {
                setCroppedPhotoUrl(croppedUrl);
                setAvatarError(null);
                setRawPhotoUrl(null);
                setPhotoUploadFailed(false);
                setStep("profile");
              }}
            />
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
