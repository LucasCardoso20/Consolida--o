import { zodResolver } from "@hookform/resolvers/zod";
import {
  Eye,
  EyeOff,
  HeartHandshake,
  LoaderCircle,
  LogIn,
  UserPlus,
} from "lucide-react";
import { useState } from "react";
import {
  useForm,
  type UseFormRegisterReturn,
} from "react-hook-form";
import { Navigate } from "react-router-dom";
import { z } from "zod";
import type { ReactNode } from "react";

import { useAuth } from "../contexts/AuthContext";
import { supabase } from "../lib/supabase";

const loginSchema = z.object({
  email: z.string().trim().email("Informe um e-mail válido."),
  password: z
    .string()
    .min(6, "A senha precisa ter pelo menos 6 caracteres."),
});

const registerSchema = loginSchema.extend({
  fullName: z
    .string()
    .trim()
    .min(3, "Informe seu nome completo.")
    .max(120, "O nome pode ter no máximo 120 caracteres."),
});

type LoginFormData = z.infer<typeof loginSchema>;
type RegisterFormData = z.infer<typeof registerSchema>;

export function LoginPage() {
  const { user, isLoading } = useAuth();
  const [mode, setMode] = useState<"LOGIN" | "REGISTER">("LOGIN");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isSendingResetEmail, setIsSendingResetEmail] = useState(false);

  const loginForm = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const registerForm = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
    },
  });

  if (!isLoading && user) {
    return <Navigate to="/" replace />;
  }

  async function handleForgotPassword() {
  setFeedback(null);

  const email = loginForm.getValues("email").trim();
  const emailValidation = loginSchema.shape.email.safeParse(email);

  if (!emailValidation.success) {
    loginForm.setError("email", {
      type: "manual",
      message: "Informe um e-mail válido para recuperar a senha.",
    });
    return;
  }

  setIsSendingResetEmail(true);

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/redefinir-senha`,
  });

  setIsSendingResetEmail(false);

  if (error) {
  console.error("Erro ao enviar e-mail de recuperação:", error);
  setFeedback(`Erro ao enviar o e-mail: ${error.message}`);
  return;
}

  setFeedback("Enviamos um link de recuperação para o seu e-mail.");
}
async function handleGoogleLogin() {
  setFeedback(null);

  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: window.location.origin,
    },
  });

  if (error) {
    console.error("Erro ao entrar com Google:", error);
    setFeedback("Não foi possível iniciar o acesso com Google. Tente novamente.");
  }
}
  async function handleLogin(data: LoginFormData) {
    setFeedback(null);

    const { error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });

    if (error) {
      setFeedback("Não foi possível entrar. Confira o e-mail e a senha.");
    }
  }

  async function handleRegister(data: RegisterFormData) {
    setFeedback(null);

    const { data: signUpData, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          full_name: data.fullName,
        },
      },
    });

    if (error) {
      setFeedback(
        "Não foi possível criar a conta. Talvez esse e-mail já esteja cadastrado.",
      );
      return;
    }

    if (!signUpData.session) {
      setFeedback(
        "Conta criada. Confira seu e-mail para confirmar o acesso antes de entrar.",
      );
      return;
    }

    setFeedback("Conta criada com sucesso. Você já pode acessar o sistema.");
  }

  const isLoginMode = mode === "LOGIN";

  return (
    <main className="flex min-h-screen items-center justify-center bg-paz-background p-4"> {/* Ajustado bg */}
      <section className="w-full max-w-md rounded-xl border border-paz-border bg-white p-6 shadow-xl shadow-paz-primary/5 sm:p-8"> {/* Ajustado rounded, border, shadow */}
        <div className="flex size-12 items-center justify-center rounded-xl bg-paz-primary text-white shadow-sm"> {/* Ajustado rounded, bg */}
          <HeartHandshake size={26} />
        </div>

        <p className="mt-6 text-sm font-semibold text-paz-primary"> {/* Ajustado text */}
          Equipe de acolhimento
        </p>

        <h1 className="mt-1 text-2xl font-bold tracking-tight text-paz-text"> {/* Ajustado text */}
          {isLoginMode ? "Entre na Consolidação" : "Criar conta de líder"}
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-paz-muted"> {/* Ajustado text */}
          {isLoginMode
            ? "Acesse para registrar e acompanhar cada visitante."
            : "Crie seu acesso para colaborar com a equipe de consolidação."}
        </p>

        {isLoginMode ? (
          <form
            onSubmit={loginForm.handleSubmit(handleLogin)}
            className="mt-7 space-y-5"
          >
            <InputField
              label="E-mail"
              type="email"
              autoComplete="email"
              placeholder="voce@igreja.com"
              error={loginForm.formState.errors.email?.message}
              registration={loginForm.register("email")}
            />

            <InputField
              label="Senha"
              type="password"
              autoComplete="current-password"
              placeholder="Sua senha"
              error={loginForm.formState.errors.password?.message}
              registration={loginForm.register("password")}
            />

            <button
  type="button"
  onClick={() => void handleForgotPassword()}
  disabled={isSendingResetEmail}
  className="text-sm font-semibold text-paz-primary hover:text-paz-hover disabled:opacity-60"
>
  {isSendingResetEmail
    ? "Enviando link..."
    : "Esqueci minha senha"}
</button>

            <SubmitButton
              isLoading={loginForm.formState.isSubmitting}
              label="Entrar"
              icon={<LogIn size={18} />}
            />

            <button
  type="button"
  onClick={() => void handleGoogleLogin()}
  className="inline-flex w-full items-center justify-center gap-3 rounded-xl border border-paz-border bg-white px-4 py-3 text-sm font-bold text-paz-text transition hover:bg-paz-background"
>
  <svg
    aria-hidden="true"
    viewBox="0 0 48 48"
    className="size-5"
  >
    <path
      fill="#EA4335"
      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
      transform="translate(0 4)"
    />
    <path
      fill="#4285F4"
      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.42 38.05 46.98 31.92 46.98 24.55Z"
    />
    <path
      fill="#FBBC05"
      d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.97-6.19Z"
      transform="translate(1 0)"
    />
    <path
      fill="#34A853"
      d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.14 1.45-4.89 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
    />
  </svg>

  Continuar com Google
</button>
          </form>
        ) : (
          <form
            onSubmit={registerForm.handleSubmit(handleRegister)}
            className="mt-7 space-y-5"
          >
            <InputField
              label="Nome completo"
              autoComplete="name"
              placeholder="Ex.: Maria Silva"
              error={registerForm.formState.errors.fullName?.message}
              registration={registerForm.register("fullName")}
            />

            <InputField
              label="E-mail"
              type="email"
              autoComplete="email"
              placeholder="voce@igreja.com"
              error={registerForm.formState.errors.email?.message}
              registration={registerForm.register("email")}
            />

            <InputField
              label="Senha"
              type="password"
              autoComplete="new-password"
              placeholder="Mínimo de 6 caracteres"
              error={registerForm.formState.errors.password?.message}
              registration={registerForm.register("password")}
            />

            <SubmitButton
              isLoading={registerForm.formState.isSubmitting}
              label="Criar conta"
              icon={<UserPlus size={18} />}
            />
          </form>
        )}

        {feedback && (
          <p className="mt-5 rounded-xl border border-paz-border bg-paz-soft p-3 text-sm leading-relaxed text-paz-text"> {/* Ajustado rounded, border, bg, text */}
            {feedback}
          </p>
        )}

        <div className="mt-7 border-t border-paz-border pt-6 text-center"> {/* Ajustado border */}
          <button
            type="button"
            onClick={() => {
              setFeedback(null);
              setMode(isLoginMode ? "REGISTER" : "LOGIN");
            }}
            className="text-sm font-bold text-paz-primary transition hover:text-paz-hover"
          >
            {isLoginMode
              ? "Ainda não tenho uma conta"
              : "Já tenho uma conta, entrar"}
          </button>
        </div>
      </section>
    </main>
  );
}

type InputFieldProps = {
  label: string;
  type?: string;
  autoComplete?: string;
  placeholder: string;
  error?: string;
  registration: UseFormRegisterReturn;
};
function InputField({
  label,
  type = "text",
  autoComplete,
  placeholder,
  error,
  registration,
}: InputFieldProps) {
  const [showPassword, setShowPassword] = useState(false);
  const isPasswordField = type === "password";
  const inputType =
    isPasswordField && showPassword ? "text" : type;

  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-paz-text">
        {label}
      </span>

      <div className="relative">
        <input
          type={inputType}
          autoComplete={autoComplete}
          placeholder={placeholder}
          {...registration}
          className={`w-full rounded-xl border bg-white px-4 py-3 pr-12 text-sm text-paz-text outline-none transition placeholder:text-paz-muted focus:ring-4 ${
            error
              ? "border-paz-error focus:border-paz-error focus:ring-paz-error/20"
              : "border-paz-border focus:border-paz-primary focus:ring-paz-soft"
          }`}
        />

        {isPasswordField && (
          <button
            type="button"
            onClick={() => setShowPassword((current) => !current)}
            aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
            aria-pressed={showPassword}
            className="absolute inset-y-0 right-3 flex items-center text-paz-muted transition hover:text-paz-primary"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>

      {error && (
        <span className="mt-1.5 block text-xs font-medium text-paz-error">
          {error}
        </span>
      )}
    </label>
  );
}

function SubmitButton({
  isLoading,
  label,
  icon,
}: {
  isLoading: boolean;
  label: string;
  icon: ReactNode;
}) {
  return (
    <button
      type="submit"
      disabled={isLoading}
      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-paz-primary px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-paz-hover disabled:cursor-not-allowed disabled:opacity-60" // Ajustado rounded, bg, hover
    >
      {isLoading ? (
        <>
          <LoaderCircle className="animate-spin" size={18} />
          Aguarde...
        </>
      ) : (
        <>
          {icon}
          {label}
        </>
      )}
    </button>
  );
}