import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform, animate } from 'motion/react';
import { Alert, User } from '../types';
import { SIMULATED_ALERT_DUFY } from '../data';
import AlertCardContent from './AlertCardContent';

interface DashboardScreenProps {
  user: User;
  alerts: Alert[];
  onLogout: () => void;
  onEditAlert: (alertId: string) => void;
  onCompleteAlert: (alertId: string) => void;
  onUpdateAlerts: (newAlerts: Alert[]) => void;
  onUpdateUser: (user: User) => void;
}

type ChatRole = 'user' | 'assistant' | 'human';

interface ChatMessage {
  id: string;
  role: ChatRole;
  author: string;
  content: string;
}

const SUPPORT_PHONE = '+33235270521';
const SUPPORT_PHONE_DISPLAY = '+33 (0)2 35 27 05 21';
const SUPPORT_EMAIL = 'pro@lehavre-etretat-tourisme.com';

const INITIAL_CHAT_MESSAGES = (userName: string): ChatMessage[] => [
  {
    id: 'welcome-ai',
    role: 'assistant',
    author: 'Assistant OT Facile',
    content: `Bonjour ${userName.split(' ')[0]} ! Je suis l'assistant IA d'OT Facile. Posez-moi vos questions sur les mises à jour, le swipe ou la validation des alertes.`,
  },
];

export default function DashboardScreen({
  user,
  alerts,
  onLogout,
  onEditAlert,
  onCompleteAlert,
  onUpdateAlerts,
  onUpdateUser,
}: DashboardScreenProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'updates' | 'contact' | 'profile'>('updates');
  const [isExiting, setIsExiting] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const photoInputRef = useRef<HTMLInputElement>(null);
  
  // Assistance — chat IA puis humain
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => INITIAL_CHAT_MESSAGES(user.name));
  const [chatInput, setChatInput] = useState('');
  const [isAssistantTyping, setIsAssistantTyping] = useState(false);
  const [supportMode, setSupportMode] = useState<'ai' | 'human'>('ai');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // States for toast alerts
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Filter pending alerts for card swipe deck
  const pendingAlerts = alerts.filter(a => a.status === 'pending');
  const activeAlert = pendingAlerts[0] || null;

  // Motion values — effet Tinder (rotation, tampons, pile)
  const dragX = useMotionValue(0);
  const rotate = useTransform(dragX, [-280, 0, 280], [-22, 0, 22]);
  const cardOpacity = useTransform(dragX, [-320, -80, 0, 80, 320], [0.5, 1, 1, 1, 0.5]);

  const rejectStampOpacity = useTransform(dragX, [-140, -35, 0], [1, 0.4, 0]);
  const rejectStampScale = useTransform(dragX, [-140, 0], [1.1, 0.6]);
  const validateStampOpacity = useTransform(dragX, [0, 35, 140], [0, 0.4, 1]);
  const validateStampScale = useTransform(dragX, [0, 140], [0.6, 1.1]);

  const bgScale = useTransform(dragX, [-200, 0, 200], [1, 0.96, 1]);
  const bgY = useTransform(dragX, [-200, 0, 200], [0, 12, 0]);
  const bgOpacityVal = useTransform(dragX, [-200, 0, 200], [1, 0.9, 1]);

  const bgScale2 = useTransform(dragX, [-200, 0, 200], [0.96, 0.92, 0.96]);
  const bgY2 = useTransform(dragX, [-200, 0, 200], [12, 24, 12]);
  const bgOpacityVal2 = useTransform(dragX, [-200, 0, 200], [0.9, 0.65, 0.9]);

  const SWIPE_OFFSET_THRESHOLD = 90;
  const SWIPE_VELOCITY_THRESHOLD = 450;
  const FLY_OUT_X = 520;

  useEffect(() => {
    dragX.set(0);
    setIsExiting(false);
  }, [activeAlert?.id, dragX]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isAssistantTyping]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const completeSwipe = async (alertId: string, action: 'validate' | 'reject') => {
    if (isExiting) return;
    setIsExiting(true);

    const targetX = action === 'validate' ? FLY_OUT_X : -FLY_OUT_X;
    await animate(dragX, targetX, {
      duration: 0.45,
      ease: [0.32, 0.72, 0, 1],
    });

    const updated = alerts.map(a => {
      if (a.id === alertId) {
        return { ...a, status: action === 'validate' ? 'validated' as const : 'rejected' as const };
      }
      return a;
    });
    onUpdateAlerts(updated);
    dragX.set(0);
    setIsExiting(false);
  };

  const handleDragEnd = (_event: unknown, info: { offset: { x: number }; velocity: { x: number } }) => {
    if (!activeAlert || isExiting) return;

    const { offset, velocity } = info;
    if (
      offset.x > SWIPE_OFFSET_THRESHOLD ||
      (offset.x > 30 && velocity.x > SWIPE_VELOCITY_THRESHOLD)
    ) {
      completeSwipe(activeAlert.id, 'validate');
    } else if (
      offset.x < -SWIPE_OFFSET_THRESHOLD ||
      (offset.x < -30 && velocity.x < -SWIPE_VELOCITY_THRESHOLD)
    ) {
      completeSwipe(activeAlert.id, 'reject');
    } else {
      animate(dragX, 0, { type: 'spring', stiffness: 360, damping: 34 });
    }
  };

  const stopDragPropagation = (e: React.PointerEvent) => {
    e.stopPropagation();
  };

  const resetDemands = () => {
    const resetAlerts = alerts.map(a => ({ ...a, status: 'pending' as const }));
    onUpdateAlerts(resetAlerts);
    showToast('Les suggestions d\'alertes ont été réinitialisées !');
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateUser({ ...user, avatar: reader.result });
        showToast('Photo de profil mise à jour.');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      showToast('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('Les mots de passe ne correspondent pas.');
      return;
    }
    setNewPassword('');
    setConfirmPassword('');
    setShowPasswordForm(false);
    showToast('Mot de passe modifié avec succès.');
  };

  const addSimulatedAlert = () => {
    const newAlert: Alert = {
      ...SIMULATED_ALERT_DUFY,
      id: `alert-${Date.now()}`,
      status: 'pending',
    };
    onUpdateAlerts([newAlert, ...alerts]);
    showToast('Une nouvelle alerte simulée a été détectée !');
  };

  const getAssistantReply = (text: string): string => {
    const lower = text.toLowerCase();
    const pending = alerts.filter(a => a.status === 'pending').length;

    if (lower.includes('swipe') || lower.includes('gliss') || lower.includes('carte') || lower.includes('valider')) {
      return 'Pour valider une alerte, glissez la carte vers la droite ou appuyez sur le cœur orange. Pour l\'ignorer, glissez à gauche ou sur la croix rouge. Vous pouvez aussi modifier ou compléter une alerte via les boutons sous la carte.';
    }
    if (lower.includes('connexion') || lower.includes('connect') || lower.includes('mot de passe') || lower.includes('login')) {
      return 'Utilisez votre email institutionnel sur l\'écran de connexion. En cas d\'oubli de mot de passe, cliquez sur « Mot de passe oublié ? » ou contactez notre équipe via les boutons ci-dessous.';
    }
    if (lower.includes('modifier') || lower.includes('compléter') || lower.includes('completer') || lower.includes('édit')) {
      return 'Sur chaque carte, « MODIFIER » ouvre le formulaire d\'édition et « COMPLÉTER » permet d\'ajouter les informations manquantes détectées par l\'IA avant publication.';
    }
    if (lower.includes('alerte') || lower.includes('mise à jour') || lower.includes('pending') || lower.includes('attente')) {
      return pending > 0
        ? `Vous avez actuellement ${pending} alerte${pending > 1 ? 's' : ''} en attente dans l'onglet Mises à jour. Passez-les en revue une par une avec le swipe.`
        : 'Toutes vos alertes sont traitées. Vous pouvez réinitialiser la démo depuis le profil ou simuler une nouvelle alerte.';
    }
    return 'Je peux vous aider sur le swipe, la validation des alertes, la connexion ou la modification des contenus. Si vous préférez un échange direct, un conseiller humain peut prendre le relais — utilisez le bouton ci-dessous ou appelez-nous.';
  };

  const getHumanReply = (text: string): string => {
    const lower = text.toLowerCase();
    if (lower.includes('urgent') || lower.includes('bloqu') || lower.includes('bug')) {
      return 'Merci pour ces précisions. Je transmets votre demande en priorité à l\'équipe technique. N\'hésitez pas à nous appeler si le blocage persiste.';
    }
    return 'Merci pour votre message. Je reviens vers vous sous 24 h ouvrées. Pour une réponse immédiate, utilisez le bouton « Nous appeler » ou « Nous envoyer un email ».';
  };

  const replyAfterDelay = (reply: ChatMessage) => {
    setIsAssistantTyping(true);
    window.setTimeout(() => {
      setChatMessages(prev => [...prev, reply]);
      setIsAssistantTyping(false);
    }, 900 + Math.random() * 500);
  };

  const handleSendChat = (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = chatInput.trim();
    if (!text || isAssistantTyping) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      author: user.name,
      content: text,
    };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');

    const wantsHuman =
      supportMode === 'human' ||
      /humain|conseiller|agent|personne|réel/i.test(text);

    if (wantsHuman && supportMode === 'ai') {
      setSupportMode('human');
      showToast('Un conseiller humain a pris le relais.');
      replyAfterDelay({
        id: `human-${Date.now()}`,
        role: 'human',
        author: 'Sophie — Support LH Étretat',
        content: `Bonjour ${user.name.split(' ')[0]}, je suis Sophie du support. ${getHumanReply(text)}`,
      });
      return;
    }

    replyAfterDelay({
      id: `reply-${Date.now()}`,
      role: supportMode === 'human' ? 'human' : 'assistant',
      author: supportMode === 'human' ? 'Sophie — Support LH Étretat' : 'Assistant OT Facile',
      content: supportMode === 'human' ? getHumanReply(text) : getAssistantReply(text),
    });
  };

  const requestHumanSupport = (announce = true) => {
    if (supportMode === 'human' && announce) return;
    setSupportMode('human');
    if (announce) {
      replyAfterDelay({
        id: `human-handoff-${Date.now()}`,
        role: 'human',
        author: 'Sophie — Support LH Étretat',
        content: `Bonjour ${user.name.split(' ')[0]}, je suis Sophie du support Le Havre Étretat Normandie Tourisme. Comment puis-je vous aider ?`,
      });
      showToast('Un conseiller humain a pris le relais.');
    }
  };

  const isLightTab =
    activeTab === 'dashboard' || activeTab === 'contact' || activeTab === 'profile';

  return (
    <div
      className={`relative min-h-screen font-sans flex flex-col justify-between overflow-hidden transition-colors duration-300 ${
        isLightTab ? 'bg-[#f8f9fa] text-[#1b1b1f]' : 'bg-[#0d0f36] text-white'
      }`}
    >
      
      {/* Dynamic Toast Feedback Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-4 left-4 right-4 z-50 bg-[#e0e0ff] text-[#020441] text-xs font-semibold px-4 py-3.5 rounded-2xl shadow-2xl flex items-center justify-between border border-[#bec2ff]/55 max-w-sm mx-auto"
          >
            <span>{toastMessage}</span>
            <button
              onClick={() => setToastMessage(null)}
              className="text-[#020441]/70 hover:text-[#020441]"
            >
              <span className="material-symbols-outlined text-sm">close</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Header App Bar */}
      <header
        className={`relative px-5 py-4 flex items-center justify-between border-b z-30 transition-colors duration-300 ${
          isLightTab
            ? 'bg-white border-[#e8e8ec]'
            : 'border-white/10 bg-[#0d0f36]/90 backdrop-blur-md'
        }`}
      >
        <img
          src={isLightTab ? '/logo-ot-facile-dark.png' : '/logo-ot-facile.png'}
          alt="OT facile"
          className="h-8 w-auto object-contain select-none"
        />

        <span className="absolute left-1/2 -translate-x-1/2 font-display font-bold text-xl tracking-tight text-[#fe9d31] select-none pointer-events-none">
          MuMa
        </span>

        <button
          id="header-user-avatar"
          onClick={() => setActiveTab('profile')}
          className="w-10 h-10 rounded-full overflow-hidden border-2 border-[#fe9d31] hover:scale-105 active:scale-95 transition-all cursor-pointer shadow-md shrink-0"
        >
          <img
            alt={user.name}
            className="w-full h-full object-cover"
            src={user.avatar}
          />
        </button>
      </header>

      {/* Core Body Container based on Bottom Navigation Selection */}
      <main className="flex-1 overflow-y-auto px-5 py-4 pb-26 hide-scrollbar flex flex-col z-10 w-full max-w-md mx-auto">
        
        {/* TAB 1: DASHBOARD STATS PANEL */}
        {activeTab === 'dashboard' && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-5"
          >
            <div>
              <h2 className="font-display font-semibold text-2xl text-[#020441]">Tableau de bord</h2>
              <p className="text-[#777680] text-xs">Suivi des actualisations en temps réel</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white border border-[#e8e8ec] p-4 rounded-3xl shadow-sm">
                <span className="material-symbols-outlined text-[#fe9d31] text-2xl mb-2">sync_alt</span>
                <p className="text-[#777680] text-[11px] font-bold uppercase tracking-wider">Mises à jour en attente</p>
                <p className="text-2xl font-bold mt-1 text-[#020441]">{pendingAlerts.length}</p>
              </div>

              <div className="bg-white border border-[#e8e8ec] p-4 rounded-3xl shadow-sm">
                <span className="material-symbols-outlined text-emerald-600 text-2xl mb-2">task_alt</span>
                <p className="text-[#777680] text-[11px] font-bold uppercase tracking-wider">Alertes validées</p>
                <p className="text-2xl font-bold mt-1 text-emerald-700">
                  {alerts.filter(a => a.status === 'validated' || a.status === 'completed').length}
                </p>
              </div>
            </div>

            <div className="bg-white border border-[#e8e8ec] p-5 rounded-3xl space-y-4 shadow-sm">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-sm text-[#020441]">Progression mensuelle</h3>
                  <p className="text-[#777680] text-xs">Objectif : 100% traités</p>
                </div>
                <span className="px-2 py-1 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-bold font-mono border border-emerald-200">
                  {Math.round((alerts.filter(a => a.status !== 'pending').length / (alerts.length || 1)) * 100)}%
                </span>
              </div>

              <div className="w-full bg-zinc-100 h-3.5 rounded-full overflow-hidden">
                <div
                  className="bg-gradient-to-r from-[#f7941d] to-[#fe9d31] h-full rounded-full transition-all duration-500"
                  style={{ width: `${(alerts.filter(a => a.status !== 'pending').length / (alerts.length || 1)) * 100}%` }}
                />
              </div>

              <div className="grid grid-cols-3 text-center text-xs divide-x divide-[#e8e8ec] pt-2 text-[#46464f]">
                <div>
                  <p className="font-bold text-[#020441] text-md font-mono">{alerts.length}</p>
                  <p className="text-[10px] text-[#777680]">Total détectés</p>
                </div>
                <div>
                  <p className="font-bold text-emerald-700 text-md font-mono">
                    {alerts.filter(a => a.status === 'validated').length}
                  </p>
                  <p className="text-[10px] text-[#777680]">Validés</p>
                </div>
                <div>
                  <p className="font-bold text-red-600 text-md font-mono">
                    {alerts.filter(a => a.status === 'rejected').length}
                  </p>
                  <p className="text-[10px] text-[#777680]">Ignorés</p>
                </div>
              </div>
            </div>

            <div className="bg-white border border-[#e8e8ec] p-5 rounded-3xl space-y-3 shadow-sm">
              <h3 className="font-bold text-sm text-[#020441]">Flux de notifications récents</h3>
              <div className="space-y-2.5 max-h-50 overflow-y-auto scrollbar-hide">
                {alerts.map(a => (
                  <div
                    key={a.id}
                    className="flex justify-between items-center text-xs bg-[#f8f9fa] p-2.5 rounded-xl border border-[#e8e8ec]"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          a.status === 'validated' || a.status === 'completed'
                            ? 'bg-emerald-500'
                            : a.status === 'rejected'
                            ? 'bg-red-500'
                            : 'bg-amber-500'
                        }`}
                      />
                      <span className="font-semibold truncate max-w-[180px] text-[#020441]">{a.title}</span>
                    </div>
                    <span className="text-[10px] text-[#777680] font-mono italic">
                      {a.status === 'validated' ? 'Validé' : a.status === 'rejected' ? 'Ignoré' : 'En attente'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 2: UPDATE CARD MATCH-SWIPE DECK — effet Tinder */}
        {activeTab === 'updates' && (
          <div className="flex-1 flex flex-col justify-between w-full mx-auto min-h-0">
            <div className="swipe-deck relative w-full max-w-[340px] mx-auto h-[min(58vh,480px)] min-h-[400px] shrink-0">
              {/* Cartes empilées en arrière-plan */}
              {activeAlert && pendingAlerts.length > 1 && (
                <div className="absolute inset-0 pointer-events-none z-0">
                  {pendingAlerts.slice(1, 3).reverse().map((alertItem, bgIdx) => {
                    const totalItems = pendingAlerts.slice(0, 3).length;
                    const itemPosition = totalItems - 1 - bgIdx;
                    const isOneBehind = itemPosition === 1;

                    const currentScale = isOneBehind ? bgScale : bgScale2;
                    const currentY = isOneBehind ? bgY : bgY2;
                    const currentOpacity = isOneBehind ? bgOpacityVal : bgOpacityVal2;

                    return (
                      <motion.div
                        key={`bg-${alertItem.id}`}
                        style={{
                          scale: currentScale,
                          y: currentY,
                          opacity: currentOpacity,
                          transformOrigin: 'center bottom',
                        }}
                        className="swipe-card absolute inset-0 bg-white text-[#1b1b1f] rounded-[28px] p-4 shadow-lg border border-[#e8e8ec] flex flex-col select-none overflow-hidden"
                      >
                        <AlertCardContent alert={alertItem} actionsMuted />
                      </motion.div>
                    );
                  })}
                </div>
              )}

              {/* Carte active — draggable */}
              <AnimatePresence mode="popLayout">
                {activeAlert ? (
                  <motion.div
                    key={activeAlert.id}
                    drag={isExiting ? false : 'x'}
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.85}
                    dragMomentum={false}
                    dragTransition={{ bounceStiffness: 220, bounceDamping: 32 }}
                    style={{ x: dragX, rotate, opacity: cardOpacity }}
                    onDragEnd={handleDragEnd}
                    initial={{ opacity: 0, scale: 0.92, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.88, transition: { duration: 0.22 } }}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    whileDrag={{ scale: 1.02, cursor: 'grabbing' }}
                    className="swipe-card absolute inset-0 bg-white text-[#1b1b1f] rounded-[28px] p-4 shadow-2xl overflow-hidden flex flex-col card-shadow border border-[#e8e8ec] touch-none cursor-grab active:cursor-grabbing select-none z-10"
                  >
                    <motion.div
                      style={{ opacity: validateStampOpacity, scale: validateStampScale }}
                      className="swipe-stamp absolute top-12 right-4 z-30 border-2 border-[#fe9d31] text-[#c56f08] font-display font-bold text-base px-2.5 py-0.5 rounded-md rotate-12 bg-white/95"
                    >
                      Valider
                    </motion.div>
                    <motion.div
                      style={{ opacity: rejectStampOpacity, scale: rejectStampScale }}
                      className="swipe-stamp absolute top-12 left-4 z-30 border-2 border-[#191e55]/40 text-[#191e55]/70 font-display font-bold text-base px-2.5 py-0.5 rounded-md -rotate-12 bg-white/95"
                    >
                      Rejeter
                    </motion.div>

                    <AlertCardContent
                      alert={activeAlert}
                      interactive
                      onPointerDownCapture={stopDragPropagation}
                      onComplete={() => onCompleteAlert(activeAlert.id)}
                      onEdit={() => onEditAlert(activeAlert.id)}
                    />
                  </motion.div>
                ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-[#191e55]/40 border border-[#e0e0ff]/10 text-center py-10 px-6 rounded-3xl flex-1 flex flex-col justify-center items-center gap-5 my-10"
                >
                  <div className="w-16 h-16 rounded-full bg-[#fe9d31]/20 flex items-center justify-center text-[#fe9d31]">
                    <span className="material-symbols-outlined text-4xl">task_alt</span>
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-xl text-white">Aucune suggestion en attente</h3>
                    <p className="text-white/60 text-xs mt-2 max-w-[260px] mx-auto leading-relaxed">
                      Bravo ! Toutes les alertes et événements détectés par l'IA ont été passés en revue.
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 w-full max-w-[240px]">
                    <button
                      id="btn-reinit-alerts"
                      onClick={resetDemands}
                      className="w-full py-3 bg-[#fe9d31] hover:bg-[#e08316] text-white text-xs font-bold rounded-full shadow-lg active:scale-95 transition-transform cursor-pointer"
                    >
                      RÉINITIALISER LES ALERTES
                    </button>
                    <button
                      id="btn-add-simulated"
                      onClick={addSimulatedAlert}
                      className="w-full py-3 bg-white/10 hover:bg-white/15 text-white text-xs font-semibold rounded-full border border-white/20 active:scale-95 transition-transform cursor-pointer"
                    >
                      + SIMULER UNE ALERTE
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

            <p className="text-center text-white/45 text-[10px] mt-3 tracking-wide uppercase">
              Glissez à droite pour valider · à gauche pour rejeter
            </p>

            {activeAlert && (
              <div className="flex items-center justify-center gap-12 mt-4 mb-2">
                <button
                  id="btn-deck-reject"
                  disabled={isExiting}
                  onClick={() => completeSwipe(activeAlert.id, 'reject')}
                  className="w-14 h-14 bg-red-500/15 hover:bg-red-500/25 border-2 border-red-400/30 rounded-full flex items-center justify-center text-red-400 active:scale-90 transition-all shadow-lg cursor-pointer disabled:opacity-50"
                  title="Ignorer cette alerte"
                >
                  <span className="material-symbols-outlined text-3xl font-bold">close</span>
                </button>

                <button
                  id="btn-deck-accept"
                  disabled={isExiting}
                  onClick={() => completeSwipe(activeAlert.id, 'validate')}
                  className="w-14 h-14 bg-[#fe9d31] hover:bg-[#e08316] text-white rounded-full flex items-center justify-center active:scale-90 transition-all shadow-2xl cursor-pointer disabled:opacity-50"
                  title="Valider et publier directement"
                >
                  <span className="material-symbols-outlined text-3xl fill-active">favorite</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: ASSISTANCE — chat IA, puis humain */}
        {activeTab === 'contact' && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col min-h-[calc(100vh-11rem)] max-h-[calc(100vh-11rem)]"
          >
            <div className="mb-3">
              <div className="flex items-center gap-2">
                <h2 className="font-display font-semibold text-2xl text-[#020441]">Assistance</h2>
                <span
                  className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                    supportMode === 'ai'
                      ? 'bg-sky-50 text-sky-700 border border-sky-200'
                      : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  }`}
                >
                  {supportMode === 'ai' ? 'IA' : 'Humain'}
                </span>
              </div>
              <p className="text-[#777680] text-xs mt-1">
                Réponse instantanée par l&apos;assistant IA, puis un conseiller si besoin.
              </p>
            </div>

            <div className="flex-1 flex flex-col bg-white border border-[#e8e8ec] rounded-3xl overflow-hidden min-h-0 shadow-sm">
              <div className="flex-1 overflow-y-auto p-4 space-y-3 hide-scrollbar">
                {chatMessages.map(msg => {
                  const isUser = msg.role === 'user';
                  const isHuman = msg.role === 'human';
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 ${
                          isUser
                            ? 'bg-[#fe9d31] text-white rounded-br-md'
                            : isHuman
                            ? 'bg-emerald-50 border border-emerald-200 text-[#020441] rounded-bl-md'
                            : 'bg-[#f0edf2] border border-[#e8e8ec] text-[#020441] rounded-bl-md'
                        }`}
                      >
                        {!isUser && (
                          <p className="text-[10px] font-bold uppercase tracking-wider mb-1 flex items-center gap-1 opacity-80">
                            <span className="material-symbols-outlined text-[14px]">
                              {isHuman ? 'support_agent' : 'smart_toy'}
                            </span>
                            {msg.author}
                          </p>
                        )}
                        <p className="text-xs leading-relaxed">{msg.content}</p>
                      </div>
                    </div>
                  );
                })}

                {isAssistantTyping && (
                  <div className="flex justify-start">
                    <div className="bg-[#f0edf2] border border-[#e8e8ec] rounded-2xl rounded-bl-md px-4 py-3 flex gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#777680]/50 animate-bounce [animation-delay:0ms]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#777680]/50 animate-bounce [animation-delay:150ms]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#777680]/50 animate-bounce [animation-delay:300ms]" />
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {supportMode === 'ai' && (
                <div className="px-3 pb-2">
                  <button
                    id="btn-request-human"
                    type="button"
                    onClick={() => requestHumanSupport(true)}
                    disabled={isAssistantTyping}
                    className="w-full py-2.5 text-[10px] font-bold tracking-wider uppercase rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    Parler à un conseiller humain
                  </button>
                </div>
              )}

              <form
                onSubmit={handleSendChat}
                className="p-3 pt-2 border-t border-[#e8e8ec] flex gap-2 bg-[#f8f9fa]"
              >
                <input
                  id="input-assistance-message"
                  type="text"
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  placeholder="Posez votre question…"
                  disabled={isAssistantTyping}
                  className="flex-1 bg-white border border-[#e8e8ec] rounded-full px-4 py-2.5 text-xs text-[#020441] outline-none focus:border-[#fe9d31] focus:ring-1 focus:ring-[#fe9d31] disabled:opacity-50"
                />
                <button
                  id="btn-assistance-send"
                  type="submit"
                  disabled={!chatInput.trim() || isAssistantTyping}
                  className="w-10 h-10 rounded-full bg-[#fe9d31] hover:bg-[#e08316] text-white flex items-center justify-center active:scale-95 transition-transform cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
                >
                  <span className="material-symbols-outlined text-lg">send</span>
                </button>
              </form>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-3 shrink-0">
              <a
                id="btn-assistance-call"
                href={`tel:${SUPPORT_PHONE}`}
                className="py-3.5 px-3 bg-white hover:bg-zinc-50 border border-[#e8e8ec] rounded-2xl flex flex-col items-center justify-center gap-1 active:scale-95 transition-transform shadow-sm"
              >
                <span className="material-symbols-outlined text-[#fe9d31] text-xl">call</span>
                <span className="text-[10px] font-bold text-[#020441] uppercase tracking-wide">Nous appeler</span>
                <span className="text-[9px] text-[#777680] text-center leading-tight">{SUPPORT_PHONE_DISPLAY}</span>
              </a>
              <a
                id="btn-assistance-email"
                href={`mailto:${SUPPORT_EMAIL}?subject=Assistance%20OT%20Facile`}
                className="py-3.5 px-3 bg-white hover:bg-zinc-50 border border-[#e8e8ec] rounded-2xl flex flex-col items-center justify-center gap-1 active:scale-95 transition-transform shadow-sm"
              >
                <span className="material-symbols-outlined text-[#319BC3] text-xl">mail</span>
                <span className="text-[10px] font-bold text-[#020441] uppercase tracking-wide">Nous envoyer un email</span>
                <span className="text-[9px] text-[#777680] text-center leading-tight truncate max-w-full px-1">
                  {SUPPORT_EMAIL}
                </span>
              </a>
            </div>
          </motion.div>
        )}

        {/* TAB 4: PROFIL */}
        {activeTab === 'profile' && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="bg-white border border-[#e8e8ec] p-6 rounded-3xl flex flex-col items-center text-center shadow-sm">
              <div className="relative mb-4">
                <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-[#fe9d31]/50 shadow-lg">
                  <img alt={user.name} className="w-full h-full object-cover" src={user.avatar} />
                </div>
                <button
                  id="btn-profile-change-photo"
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="absolute -bottom-1 -right-1 w-9 h-9 rounded-full bg-[#fe9d31] text-white flex items-center justify-center shadow-md active:scale-95 cursor-pointer"
                  title="Changer la photo"
                >
                  <span className="material-symbols-outlined text-[18px]">photo_camera</span>
                </button>
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhotoChange}
                />
              </div>
              <h3 className="font-display font-semibold text-2xl text-[#020441]">{user.name}</h3>
              <p className="text-[#46464f] text-sm mt-1">{user.role}</p>
              <p className="text-[#777680] text-[11px] mt-2">{user.organisation}</p>
              <p className="text-[#777680] text-[11px] mt-1">{user.email}</p>
            </div>

            <div className="bg-white border border-[#e8e8ec] rounded-3xl p-2 text-left text-sm shadow-sm">
              <button
                id="btn-profile-change-photo-row"
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="w-full text-left p-3.5 hover:bg-[#f8f9fa] rounded-xl flex items-center justify-between transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-3 text-[#020441]">
                  <span className="material-symbols-outlined text-[#fe9d31]">account_circle</span>
                  Changer ma photo de profil
                </span>
                <span className="material-symbols-outlined text-[#c7c5d1]">chevron_right</span>
              </button>

              <button
                id="btn-profile-change-password"
                type="button"
                onClick={() => setShowPasswordForm(v => !v)}
                className="w-full text-left p-3.5 hover:bg-[#f8f9fa] rounded-xl flex items-center justify-between transition-colors cursor-pointer border-t border-[#e8e8ec]"
              >
                <span className="flex items-center gap-3 text-[#020441]">
                  <span className="material-symbols-outlined text-[#fe9d31]">lock</span>
                  Modifier mon mot de passe
                </span>
                <span className="material-symbols-outlined text-[#c7c5d1]">
                  {showPasswordForm ? 'expand_less' : 'chevron_right'}
                </span>
              </button>

              <AnimatePresence>
                {showPasswordForm && (
                  <motion.form
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    onSubmit={handlePasswordSubmit}
                    className="overflow-hidden border-t border-[#e8e8ec] px-3 pb-3 pt-2 space-y-2"
                  >
                    <input
                      id="input-new-password"
                      type="password"
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      placeholder="Nouveau mot de passe"
                      className="w-full bg-[#f8f9fa] border border-[#e8e8ec] rounded-xl px-4 py-2.5 text-xs text-[#020441] outline-none focus:border-[#fe9d31] focus:ring-1 focus:ring-[#fe9d31]"
                    />
                    <input
                      id="input-confirm-password"
                      type="password"
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      placeholder="Confirmer le mot de passe"
                      className="w-full bg-[#f8f9fa] border border-[#e8e8ec] rounded-xl px-4 py-2.5 text-xs text-[#020441] outline-none focus:border-[#fe9d31] focus:ring-1 focus:ring-[#fe9d31]"
                    />
                    <button
                      id="btn-password-save"
                      type="submit"
                      className="w-full py-2.5 bg-[#fe9d31] hover:bg-[#e08316] text-white text-xs font-bold rounded-xl active:scale-95 transition-transform cursor-pointer"
                    >
                      Enregistrer
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>

            <div className="bg-white border border-[#e8e8ec] rounded-3xl p-4 text-left space-y-1 text-xs shadow-sm">
              <h4 className="font-bold text-[#777680] px-2 uppercase text-[10px] tracking-widest mb-2">
                Mode démo
              </h4>
              <button
                id="btn-profile-reinit-data"
                type="button"
                onClick={resetDemands}
                className="w-full text-left p-3 hover:bg-[#f8f9fa] rounded-xl flex items-center justify-between transition-colors cursor-pointer text-[#46464f]"
              >
                <span className="flex items-center gap-2.5">
                  <span className="material-symbols-outlined text-amber-600">restart_alt</span>
                  Réinitialiser les alertes
                </span>
                <span className="material-symbols-outlined text-[#c7c5d1]">chevron_right</span>
              </button>
              <button
                id="btn-profile-simule-alert"
                type="button"
                onClick={addSimulatedAlert}
                className="w-full text-left p-3 hover:bg-[#f8f9fa] rounded-xl flex items-center justify-between transition-colors cursor-pointer text-[#46464f]"
              >
                <span className="flex items-center gap-2.5">
                  <span className="material-symbols-outlined text-sky-600">add</span>
                  Simuler une nouvelle alerte
                </span>
                <span className="material-symbols-outlined text-[#c7c5d1]">chevron_right</span>
              </button>
            </div>

            <button
              id="btn-profile-logout"
              type="button"
              onClick={onLogout}
              className="w-full py-4 border border-red-200 hover:border-red-300 text-red-600 font-bold text-xs rounded-2xl active:scale-95 transition-all cursor-pointer text-center bg-red-50"
            >
              Se déconnecter
            </button>
          </motion.div>
        )}

      </main>

      {/* Styled Fixed Bottom Navigation Bar (Matching design in index_2.png) */}
      <nav
        className={`fixed bottom-0 left-0 right-0 border-t px-5 py-3 flex justify-between items-center z-40 max-w-lg mx-auto transition-colors duration-300 ${
          isLightTab ? 'bg-white border-[#e8e8ec]' : 'bg-[#070821] border-white/10'
        }`}
      >
        <button
          id="tab-nav-dashboard"
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center justify-center gap-1 flex-1 cursor-pointer transition-colors max-w-20 ${
            activeTab === 'dashboard'
              ? isLightTab
                ? 'text-[#020441]'
                : 'text-white'
              : isLightTab
              ? 'text-[#777680] hover:text-[#020441]'
              : 'text-white/40 hover:text-white/70'
          }`}
        >
          <span className="material-symbols-outlined text-lg">style</span>
          <span className="text-[10px] font-sans">Tableau de bord</span>
        </button>

        {/* Tab 2: Mises à jour (Selected with custom orange pill background style) */}
        <button
          id="tab-nav-updates"
          onClick={() => setActiveTab('updates')}
          className="flex-1 max-w-28 cursor-pointer relative flex items-center justify-center h-12"
        >
          {activeTab === 'updates' ? (
            <div 
              style={{ backgroundColor: '#f7941d' }}
              className="w-full h-full rounded-2xl flex flex-col items-center justify-center gap-0.5 text-white font-bold shadow-md shadow-[#f7941d]/20 transition-all duration-300"
            >
              <span className="material-symbols-outlined text-lg fill-active">sync_alt</span>
              <span className="text-[9px] font-sans">Mises à jour</span>
            </div>
          ) : (
            <div
              className={`flex flex-col items-center justify-center gap-1 ${
                isLightTab ? 'text-[#777680] hover:text-[#020441]' : 'text-white/40 hover:text-white/70'
              }`}
            >
              <span className="material-symbols-outlined text-lg">sync_alt</span>
              <span className="text-[10px] font-sans">Mises à jour</span>
            </div>
          )}
        </button>

        <button
          id="tab-nav-contact"
          onClick={() => setActiveTab('contact')}
          className={`flex flex-col items-center justify-center gap-1 flex-1 cursor-pointer transition-colors max-w-20 ${
            activeTab === 'contact'
              ? isLightTab
                ? 'text-[#020441]'
                : 'text-white'
              : isLightTab
              ? 'text-[#777680] hover:text-[#020441]'
              : 'text-white/40 hover:text-white/70'
          }`}
        >
          <span className="material-symbols-outlined text-lg">support_agent</span>
          <span className="text-[10px] font-sans">Assistance</span>
        </button>

        <button
          id="tab-nav-profile"
          onClick={() => setActiveTab('profile')}
          className={`flex flex-col items-center justify-center gap-1 flex-1 cursor-pointer transition-colors max-w-20 ${
            activeTab === 'profile'
              ? isLightTab
                ? 'text-[#020441]'
                : 'text-white'
              : isLightTab
              ? 'text-[#777680] hover:text-[#020441]'
              : 'text-white/40 hover:text-white/70'
          }`}
        >
          <span className="material-symbols-outlined text-lg">person</span>
          <span className="text-[10px] font-sans">Profil</span>
        </button>

      </nav>
    </div>
  );
}
