import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
export function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isPasswordUpdated, setIsPasswordUpdated] = useState(false);

  useEffect(() => {
  void supabase.auth.getSession().then(({ data, error }) => {
    console.log("[recuperação] sessão:", data.session);
    console.log("[recuperação] erro:", error);
    console.log("[recuperação] URL:", window.location.href);
  });
}, []);
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    if (password.length < 6) {
      setFeedback("A senha precisa ter pelo menos 6 caracteres.");
      return;
    }

    if (password !== confirmPassword) {
      setFeedback("As senhas não coincidem.");
      return;
    }

    setIsSaving(true);

    const { error } = await supabase.auth.updateUser({ password });

setIsSaving(false);

if (error) {
  console.error("Erro ao redefinir senha:", error);
  setFeedback(`Erro ao redefinir senha: ${error.message}`);
  return;
}
    setIsPasswordUpdated(true);
  }

  if (isPasswordUpdated) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-paz-background p-4">
        <section className="w-full max-w-md rounded-xl border border-paz-border bg-white p-6 shadow-xl sm:p-8">
          <h1 className="text-2xl font-bold text-paz-text">
            Senha atualizada
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-paz-muted">
            Sua senha foi alterada. Agora você já pode entrar com a nova senha.
          </p>

          <Link
            to="/login"
            className="mt-6 inline-flex rounded-xl bg-paz-primary px-4 py-3 text-sm font-bold text-white hover:bg-paz-hover"
          >
            Voltar para o login
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-paz-background p-4">
      <section className="w-full max-w-md rounded-xl border border-paz-border bg-white p-6 shadow-xl sm:p-8">
        <h1 className="text-2xl font-bold text-paz-text">
          Criar nova senha
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-paz-muted">
          Escolha uma nova senha para sua conta.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-paz-text">
              Nova senha
            </span>
            <input
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Mínimo de 6 caracteres"
              className="w-full rounded-xl border border-paz-border bg-white px-4 py-3 text-sm text-paz-text outline-none focus:border-paz-primary focus:ring-4 focus:ring-paz-soft"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-bold text-paz-text">
              Confirme a nova senha
            </span>
            <input
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Digite novamente a nova senha"
              className="w-full rounded-xl border border-paz-border bg-white px-4 py-3 text-sm text-paz-text outline-none focus:border-paz-primary focus:ring-4 focus:ring-paz-soft"
            />
          </label>

          {feedback && (
            <p
              role="alert"
              className="rounded-xl border border-paz-error bg-paz-error/10 p-3 text-sm text-paz-error"
            >
              {feedback}
            </p>
          )}

          <button
            type="submit"
            disabled={isSaving}
            className="w-full rounded-xl bg-paz-primary px-4 py-3 text-sm font-bold text-white hover:bg-paz-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? "Salvando..." : "Salvar nova senha"}
          </button>
        </form>
      </section>
    </main>
  );
}