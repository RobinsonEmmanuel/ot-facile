import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Alert, User } from '../types';
import { PRESET_ALERT_IMAGES } from '../photos';

interface EditScreenProps {
  user: User;
  alert: Alert;
  onBack: () => void;
  onSave: (updatedAlert: Alert) => void;
}

export default function EditScreen({ user, alert, onBack, onSave }: EditScreenProps) {
  const [title, setTitle] = useState(alert.title);
  const [description, setDescription] = useState(alert.description);
  const [dateDebut, setDateDebut] = useState(alert.dateDebut);
  const [dateFin, setDateFin] = useState(alert.dateFin);
  const [images, setImages] = useState<string[]>(alert.images);
  const [links, setLinks] = useState<string[]>(alert.links);

  const [newLinkUrl, setNewLinkUrl] = useState('');
  const [showAddPresetModal, setShowAddPresetModal] = useState(false);

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    // Helper to format simplified months for datesText
    const formatFrenchDateText = (start: string, end: string) => {
      try {
        const option: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric' };
        const dStart = new Date(start);
        const dEnd = new Date(end);
        if (isNaN(dStart.getTime()) || isNaN(dEnd.getTime())) return alert.datesText;
        
        const formatter = new Intl.DateTimeFormat('fr-FR', option);
        return `${formatter.format(dStart)} — ${formatter.format(dEnd)}`;
      } catch (err) {
        return `${start} — ${end}`;
      }
    };

    const updatedAlert: Alert = {
      ...alert,
      title,
      description,
      dateDebut,
      dateFin,
      datesText: formatFrenchDateText(dateDebut, dateFin),
      images,
      links,
      // Change status to complete/updated if needed, or keep it as complete/ready to validate
    };
    onSave(updatedAlert);
  };

  const handleAddLink = () => {
    if (newLinkUrl.trim() && !links.includes(newLinkUrl)) {
      setLinks([...links, newLinkUrl.trim()]);
      setNewLinkUrl('');
    } else if (!newLinkUrl) {
      // Create empty template slot for entering
      setLinks([...links, 'https://www.lhe-tourisme.fr/nouveau-lien']);
    }
  };

  const handleRemoveLink = (indexToRemove: number) => {
    setLinks(links.filter((_, idx) => idx !== indexToRemove));
  };

  const handleRemoveImage = (indexToRemove: number) => {
    setImages(images.filter((_, idx) => idx !== indexToRemove));
  };

  const handleAddPresetImage = (url: string) => {
    if (!images.includes(url)) {
      setImages([...images, url]);
    }
    setShowAddPresetModal(false);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 0, x: 0 }} // wait, let's make it slide in naturally
      whileInView={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -100 }}
      className="bg-brand-surface-light min-h-screen text-[#1b1b1f] font-sans flex flex-col justify-between"
    >
      {/* Top App Header Bar */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-brand-surface-light border-b border-brand-outline-variant flex items-center justify-between px-4 z-40 max-w-md mx-auto">
        <div className="flex items-center gap-3">
          <button 
            id="btn-edit-back"
            onClick={onBack}
            className="p-2 -ml-2 rounded-full hover:bg-gray-200/60 active:scale-90 transition-transform cursor-pointer"
          >
            <span className="material-symbols-outlined text-brand-primary text-xl">arrow_back</span>
          </button>
          <h1 className="font-display font-bold text-lg text-brand-primary">Modifier l'information</h1>
        </div>

        <div className="w-10 h-10 rounded-full overflow-hidden border border-brand-outline-variant shrink-0">
          <img
            alt={user.name}
            className="w-full h-full object-cover"
            src={user.avatar}
          />
        </div>
      </header>

      {/* Main Form Area */}
      <main className="flex-1 overflow-y-auto pt-20 pb-36 px-4 max-w-md mx-auto w-full hide-scrollbar">
        <form onSubmit={handleUpdate} className="space-y-6">
          
          {/* Section 1: Informations Générales */}
          <section className="space-y-4">
            <h2 className="text-[11px] font-bold tracking-widest text-brand-outline uppercase pl-1">
              Informations Générales
            </h2>

            {/* Input fields */}
            <div className="space-y-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-gray-500 uppercase pl-1">
                  TITRE DE L'ALERTE
                </label>
                <input 
                  id="edit-input-title"
                  type="text"
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full bg-white border border-brand-outline-variant rounded-2xl px-4 py-3.5 focus:outline-none focus:border-2 focus:border-brand-primary text-sm transition-all"
                  placeholder="Ex : Travaux de voirie"
                />
              </div>

              <div className="flex flex-col gap-1.5 mt-2">
                <label className="text-[11px] font-bold text-gray-500 uppercase pl-1">
                  DESCRIPTION
                </label>
                <textarea 
                  id="edit-textarea-desc"
                  required
                  rows={4}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  className="w-full bg-white border border-brand-outline-variant rounded-2xl px-4 py-3.5 focus:outline-none focus:border-2 focus:border-brand-primary text-sm transition-all resize-none"
                  placeholder="Détails de la suggestion..."
                />
              </div>
            </div>
          </section>

          {/* Section 2: Période & Validité */}
          <section className="space-y-3">
            <h2 className="text-[11px] font-bold tracking-widest text-brand-outline uppercase pl-1">
              Période & Validité
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-gray-500 uppercase pl-1">
                  DATE DE DÉBUT
                </label>
                <input 
                  id="edit-input-date-debut"
                  type="date"
                  value={dateDebut}
                  onChange={e => setDateDebut(e.target.value)}
                  className="w-full bg-white border border-brand-outline-variant rounded-2xl px-4 py-3.5 text-xs outline-none focus:border-2 focus:border-brand-primary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-gray-500 uppercase pl-1">
                  DATE DE FIN
                </label>
                <input 
                  id="edit-input-date-fin"
                  type="date"
                  value={dateFin}
                  onChange={e => setDateFin(e.target.value)}
                  className="w-full bg-white border border-brand-outline-variant rounded-2xl px-4 py-3.5 text-xs outline-none focus:border-2 focus:border-brand-primary"
                />
              </div>
            </div>
          </section>

          {/* Section 3: Médias */}
          <section className="space-y-3">
            <div className="flex justify-between items-center">
              <h2 className="text-[11px] font-bold tracking-widest text-brand-outline uppercase pl-1">
                Médias (Images / Vidéos)
              </h2>
              <button 
                id="btn-edit-add-photo"
                type="button"
                onClick={() => setShowAddPresetModal(true)}
                className="text-brand-ocean-blue font-bold text-[11px] tracking-wide flex items-center gap-1 hover:underline cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">add_circle</span>
                <span>AJOUTER</span>
              </button>
            </div>

            {/* Asymmetric / Bento Style Grid of Images */}
            <div className="grid grid-cols-6 grid-rows-2 gap-2 h-48">
              {/* Main Image (covers 4 columns, both rows) */}
              <div className="col-span-4 row-span-2 relative rounded-2xl overflow-hidden group border border-brand-outline-variant shadow-sm">
                {images[0] ? (
                  <>
                    <img 
                      alt="Alerte Média 1" 
                      className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-300" 
                      src={images[0]} 
                    />
                    <button 
                      type="button"
                      onClick={() => handleRemoveImage(0)}
                      className="absolute top-2 right-2 bg-black/40 hover:bg-black/60 text-white p-1.5 rounded-full backdrop-blur-sm cursor-pointer transition-colors"
                    >
                      <span className="material-symbols-outlined text-[14px]">close</span>
                    </button>
                  </>
                ) : (
                  <div className="w-full h-full bg-zinc-100 flex flex-col items-center justify-center text-zinc-400 gap-1 text-center p-2">
                    <span className="material-symbols-outlined text-2xl">image_not_supported</span>
                    <span className="text-[9px] font-bold">Aperçu indisponible</span>
                  </div>
                )}
              </div>

              {/* Secondary image (covers 2 columns, 1 row) */}
              <div className="col-span-2 row-span-1 relative rounded-2xl overflow-hidden border border-brand-outline-variant bg-zinc-100 shadow-sm">
                {images[1] ? (
                  <>
                    <img alt="Alerte Média 2" className="w-full h-full object-cover" src={images[1]} />
                    <button 
                      type="button"
                      onClick={() => handleRemoveImage(1)}
                      className="absolute top-1.5 right-1.5 bg-black/40 hover:bg-black/65 text-white p-1 rounded-full backdrop-blur-sm cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[12px]">close</span>
                    </button>
                  </>
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-zinc-400">
                    <span className="material-symbols-outlined text-sm">image</span>
                  </div>
                )}
              </div>

              {/* Plus Box showing quantity of extra images */}
              <div 
                onClick={() => setShowAddPresetModal(true)}
                className="col-span-2 row-span-1 bg-brand-surface-container flex flex-col items-center justify-center rounded-2xl border border-dashed border-brand-outline gap-1 cursor-pointer hover:bg-zinc-200/80 active:scale-95 transition-all"
              >
                <span className="material-symbols-outlined text-zinc-500">image</span>
                <span className="text-[9px] font-bold text-zinc-500 uppercase">
                  {images.length > 2 ? `+${images.length - 2} PLUS` : 'PLUS'}
                </span>
              </div>
            </div>
          </section>

          {/* Preset Images picker modal */}
          {showAddPresetModal && (
            <div className="bg-black/40 fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-white rounded-[24px] p-5 w-full max-w-sm space-y-4 shadow-2xl"
              >
                <div className="flex justify-between items-center">
                  <h3 className="font-display font-bold text-sm text-brand-primary">Choisir un média d'illustration</h3>
                  <button type="button" onClick={() => setShowAddPresetModal(false)}>
                    <span className="material-symbols-outlined text-gray-400">close</span>
                  </button>
                </div>
                
                <div className="grid grid-cols-2 gap-2">
                  {PRESET_ALERT_IMAGES.map((url, i) => (
                    <button 
                      key={i}
                      type="button"
                      onClick={() => handleAddPresetImage(url)}
                      className="h-20 rounded-xl overflow-hidden border border-gray-100 hover:border-brand-ocean-blue active:scale-95 transition-all"
                    >
                      <img alt={`Illustration ${i}`} className="w-full h-full object-cover" src={url} />
                    </button>
                  ))}
                </div>

                <div className="space-y-2">
                  <p className="text-[10px] text-zinc-500 font-semibold uppercase">Ou saisir l'URL directe d'une image</p>
                  <div className="flex gap-2">
                    <input 
                      type="url" 
                      placeholder="https://example.com/photo.jpg" 
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handleAddPresetImage((e.target as HTMLInputElement).value);
                        }
                      }}
                      className="bg-zinc-100 flex-1 px-3 py-2 rounded-xl text-xs outline-none focus:ring-1 focus:ring-brand-primary" 
                    />
                  </div>
                </div>
              </motion.div>
            </div>
          )}

          {/* Section 4: Liens utiles */}
          <section className="space-y-3">
            <h2 className="text-[11px] font-bold tracking-widest text-brand-outline uppercase pl-1">
              Liens Utiles
            </h2>

            <div className="space-y-2.5">
              {links.map((link, index) => (
                <div key={index} className="flex items-center gap-3 bg-white p-3.5 rounded-2xl border border-brand-outline-variant shadow-sm transition-all">
                  <div className="w-9 h-9 rounded-xl bg-brand-surface-container flex items-center justify-center text-brand-primary">
                    <span className="material-symbols-outlined text-md">link</span>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-brand-on-surface truncate pr-1">
                      {link}
                    </p>
                    <p className="text-[9px] font-bold text-[#319BC3] uppercase tracking-wide">
                      LIEN WEB {index + 1}
                    </p>
                  </div>
                  
                  <button 
                    type="button"
                    onClick={() => handleRemoveLink(index)}
                    className="p-2 text-brand-error hover:bg-neutral-100 rounded-full transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </div>
              ))}

              <div className="flex gap-2 bg-white/20 p-1.5 rounded-2xl border border-brand-outline-variant/60">
                <input 
                  type="url"
                  value={newLinkUrl}
                  onChange={e => setNewLinkUrl(e.target.value)}
                  placeholder="https://site-web.com/info"
                  className="bg-transparent text-xs px-3 py-2 outline-none flex-1 placeholder:text-zinc-400"
                />
                <button
                  type="button"
                  onClick={handleAddLink}
                  className="bg-brand-primary text-white text-[11px] font-bold px-4 py-2 rounded-xl hover:bg-brand-primary-container active:scale-95 transition-all text-center cursor-pointer uppercase"
                >
                  Ajouter
                </button>
              </div>

              <button 
                type="button"
                onClick={handleAddLink}
                className="w-full py-3.5 border border-dashed border-brand-outline-variant hover:bg-white/40 active:scale-98 rounded-2xl flex items-center justify-center gap-2 text-brand-outline transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined text-md">add</span>
                <span className="text-[11px] font-bold uppercase tracking-wider">Ajouter un lien</span>
              </button>
            </div>
          </section>

        </form>
      </main>

      {/* Fixed Footer Action Area (Matching bottom of screen in index_3.png) */}
      <footer className="fixed bottom-0 left-0 right-0 bg-white border-t border-brand-outline-variant px-4 py-4 z-40 max-w-md mx-auto shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
        <div className="flex gap-3">
          <button 
            id="btn-edit-cancel"
            type="button"
            onClick={onBack}
            className="flex-1 py-4 border border-brand-primary hover:bg-gray-50 active:scale-95 transition-all text-brand-primary font-bold text-[11px] tracking-widest rounded-xl text-center cursor-pointer uppercase"
          >
            Annuler
          </button>
          
          <button 
            id="btn-edit-submit"
            type="button"
            onClick={handleUpdate}
            className="flex-[1.5] py-4 bg-brand-primary hover:bg-brand-primary-container active:scale-95 transition-all text-white font-bold text-[11px] tracking-widest rounded-xl text-center shadow-lg hover:brightness-110 cursor-pointer uppercase"
          >
            Mettre à jour
          </button>
        </div>
      </footer>
    </motion.div>
  );
}
