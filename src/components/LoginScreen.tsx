import React, { useState } from 'react';
import { motion } from 'motion/react';

interface LoginScreenProps {
  onLoginSuccess: (email: string) => void;
}

export default function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const [email, setEmail] = useState('emmanuel.robinson@muma-lehavre.fr');
  const [password, setPassword] = useState('••••••••');
  const [errorFeedback, setErrorFeedback] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setErrorFeedback('Veuillez renseigner votre email.');
      return;
    }
    onLoginSuccess(email);
  };

  const handleDifficultyClick = () => {
    setErrorFeedback('Contactez le support : support@muma-lehavre.fr');
    setTimeout(() => setErrorFeedback(null), 5000);
  };

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      id="login-screen"
      className="relative min-h-screen w-full flex flex-col items-center justify-between px-6 py-10 overflow-y-auto brand-gradient text-white font-sans"
    >
      <section className="w-full max-w-sm flex flex-col items-center text-center pt-4">
        <motion.img
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.15, type: 'spring' }}
          src="/logo-ot-facile.png"
          alt="OT facile"
          className="h-28 w-auto object-contain mb-6"
        />
        <p className="text-white/80 text-sm font-medium tracking-wide">
          Actualisez vos données en 1 clic
        </p>
      </section>

      <section className="w-full max-w-sm flex flex-col gap-4 flex-1 justify-center py-6">
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            id="input-email"
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="glass-input w-full h-12 px-5 rounded-full text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-brand-secondary transition-all text-sm"
            placeholder="Email professionnel"
          />
          <input
            id="input-password"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="glass-input w-full h-12 px-5 rounded-full text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-brand-secondary transition-all text-sm"
            placeholder="Mot de passe"
          />

          {errorFeedback && (
            <div className="bg-brand-secondary/25 border border-brand-secondary/40 text-white text-xs px-4 py-2.5 rounded-xl text-center">
              {errorFeedback}
            </div>
          )}

          <button
            id="btn-login-submit"
            type="submit"
            style={{ backgroundColor: '#f7941d' }}
            className="w-full h-12 rounded-full font-display font-semibold text-white flex items-center justify-center gap-2 shadow-lg active:scale-95 hover:brightness-110 transition-transform cursor-pointer text-sm"
          >
            Se connecter
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </button>
        </form>

        <button
          id="btn-forgot-password"
          type="button"
          onClick={() => setErrorFeedback('Un email de réinitialisation a été envoyé.')}
          className="text-white/60 text-center text-xs hover:text-white transition-colors hover:underline"
        >
          Mot de passe oublié ?
        </button>

        <div className="flex items-center gap-3 py-1">
          <div className="flex-1 h-px bg-white/15" />
          <span className="text-[11px] text-white/45">ou</span>
          <div className="flex-1 h-px bg-white/15" />
        </div>

        <button
          id="btn-login-google"
          type="button"
          onClick={() => onLoginSuccess('emmanuel.robinson@muma-lehavre.fr')}
          className="glass-btn w-full h-11 rounded-full flex items-center justify-center gap-2.5 cursor-pointer active:scale-[0.98]"
        >
          <span className="w-5 h-5 rounded-full bg-white flex items-center justify-center text-[10px] font-bold text-[#4285F4]">
            G
          </span>
          <span className="text-sm font-medium text-white">Continuer avec Google</span>
        </button>

        <button
          id="btn-login-difficulties"
          type="button"
          onClick={handleDifficultyClick}
          className="text-white/55 hover:text-white/80 text-[11px] py-2 transition-colors cursor-pointer text-center"
        >
          Difficultés de connexion ?
        </button>
      </section>

      <footer className="w-full max-w-sm flex flex-col items-center pb-4 pt-2">
        <img
          src="/logo-normandie-tourisme.jpg"
          alt="Démo Webinaire Normandie Tourisme"
          className="w-20 h-20 object-contain rounded-full bg-white/95 p-1 shadow-lg opacity-90"
        />
      </footer>
    </motion.main>
  );
};
