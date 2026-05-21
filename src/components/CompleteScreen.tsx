import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Alert, User } from '../types';
import { PRESET_ALERT_IMAGES } from '../photos';

interface CompleteScreenProps {
  user: User;
  alert: Alert;
  onBack: () => void;
  onSave: (updatedAlert: Alert) => void;
}

export default function CompleteScreen({ user, alert, onBack, onSave }: CompleteScreenProps) {
  const [description, setDescription] = useState(alert.description);
  const [images, setImages] = useState<string[]>(alert.images);
  const [videoUrl, setVideoUrl] = useState('');
  const [videoFeedback, setVideoFeedback] = useState<string | null>(null);
  const [links, setLinks] = useState<string[]>(alert.links.length > 0 ? alert.links : ['https://www.muma-lehavre.fr/fr/expositions']);
  
  const [dragActive, setDragActive] = useState(false);
  const [showPhotoPicker, setShowPhotoPicker] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    // Grab preset randomly on files drop to simulate upload action!
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const idx = Math.floor(Math.random() * PRESET_ALERT_IMAGES.length);
      const randomPreset = PRESET_ALERT_IMAGES[idx];
      if (!images.includes(randomPreset)) {
        setImages([...images, randomPreset]);
      }
    }
  };

  const simulatePhotoUpload = () => {
    setShowPhotoPicker(true);
  };

  const handleAddPresetPhoto = (url: string) => {
    if (!images.includes(url)) {
      setImages([...images, url]);
    }
    setShowPhotoPicker(false);
  };

  const handleDeleteImage = (indexToRemove: number) => {
    setImages(images.filter((_, idx) => idx !== indexToRemove));
  };

  const handleAddLink = () => {
    setLinks([...links, 'https://']);
  };

  const handleUpdateLinkValue = (index: number, val: string) => {
    const updated = [...links];
    updated[index] = val;
    setLinks(updated);
  };

  const handleDeleteLink = (indexToRemove: number) => {
    setLinks(links.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedAlert: Alert = {
      ...alert,
      description,
      images,
      links: links.filter(l => l.trim() !== '' && l !== 'https://'),
      status: 'completed' as const, // mark as complete in state
    };
    onSave(updatedAlert);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -100 }}
      className="bg-brand-surface-light text-[#1b1b1f] font-sans pb-32 flex flex-col min-h-screen justify-between"
    >
      {/* Top App Header Bar */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-brand-surface-light border-b border-brand-outline-variant flex items-center justify-between px-4 z-40 max-w-md mx-auto">
        <div className="flex items-center gap-4">
          <button 
            id="btn-complete-back"
            onClick={onBack}
            className="p-2 -ml-2 rounded-full hover:bg-zinc-100 active:scale-95 transition-transform cursor-pointer"
          >
            <span className="material-symbols-outlined text-brand-primary text-xl">arrow_back</span>
          </button>
          <h1 className="font-display font-bold text-lg text-brand-primary">Compléter l'information</h1>
        </div>

        <div className="w-10 h-10 rounded-full overflow-hidden border border-brand-outline-variant shrink-0">
          <img
            alt={user.name}
            className="w-full h-full object-cover"
            src={user.avatar}
          />
        </div>
      </header>

      {/* Main content body canvas */}
      <main className="pt-20 px-4 max-w-md mx-auto w-full flex-1 overflow-y-auto hide-scrollbar">
        <form onSubmit={handleSave} className="space-y-6">
          
          {/* Context Alert Card (Top inside complete screen in index_4.png) */}
          <div className="bg-brand-surface-container-low border border-brand-outline-variant rounded-2xl p-4.5 relative overflow-hidden shadow-sm">
            <div className="absolute top-0 right-0 p-3 opacity-10">
              <span className="material-symbols-outlined scale-[3] text-zinc-800">palette</span>
            </div>
            
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 bg-brand-secondary-container text-amber-950 text-[10px] font-bold rounded uppercase tracking-wider">
                {alert.tag}
              </span>
            </div>
            
            <h2 className="font-display font-bold text-lg text-brand-primary mb-1">
              {alert.title}
            </h2>
            
            <p className="text-xs text-[#46464f] flex items-center gap-1 font-medium">
              <span className="material-symbols-outlined text-[16px] text-brand-ocean-blue">location_on</span> 
              <span>{alert.location}</span>
            </p>
          </div>

          {/* Detailed Input Stack */}
          <div className="space-y-5">
            
            {/* Description détaillée Textarea */}
            <section className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-brand-on-surface-variant uppercase pl-1">
                Description détaillée
              </label>
              <textarea 
                id="complete-textarea-desc"
                required
                value={description}
                onChange={e => setDescription(e.target.value)}
                rows={4}
                className="w-full bg-white border border-brand-outline-variant rounded-2xl p-4 text-sm focus:border-brand-primary focus:ring-1 focus:ring-brand-primary outline-none transition-all placeholder:text-zinc-400"
                placeholder="Précisez les horaires, le contenu de l'exposition, ou les tarifs spécifiques..."
              />
            </section>

            {/* Media Section: Photos upload simulated zone */}
            <section className="flex flex-col gap-1.5">
              <div className="flex justify-between items-end pl-1">
                <label className="text-[11px] font-bold text-brand-on-surface-variant uppercase">
                  Ajouter des photos
                </label>
                <span className="text-[10px] text-zinc-400 font-mono italic">Maximum 5 fichiers</span>
              </div>

              {/* Drag and Drop Zone representation */}
              <div 
                id="drop-zone-photos"
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={simulatePhotoUpload}
                className={`group cursor-pointer bg-white border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center gap-2 hover:border-brand-ocean-blue hover:bg-brand-surface-container-low transition-all ${
                  dragActive ? 'border-brand-ocean-blue bg-blue-50/20' : 'border-brand-outline-variant'
                }`}
              >
                <div className="w-12 h-12 rounded-full bg-brand-surface-container flex items-center justify-center text-brand-ocean-blue group-hover:scale-105 transition-transform duration-300">
                  <span className="material-symbols-outlined text-[28px]">add_a_photo</span>
                </div>
                <p className="text-xs text-center font-semibold text-gray-700">
                  Glissez vos photos ici ou <span className="text-brand-ocean-blue underline">parcourez</span>
                </p>
                <p className="text-[10px] text-zinc-400 font-mono">JPG, PNG jusqu'à 10MB</p>
              </div>

              {/* Photo Previews Horizontal listing */}
              <div className="flex gap-2.5 mt-2 overflow-x-auto scrollbar-hide py-1">
                {images.map((image, i) => (
                  <div key={i} className="relative w-20 h-20 flex-shrink-0 rounded-xl overflow-hidden border border-brand-outline-variant shadow-sm group">
                    <img alt={`Média ${i}`} className="w-full h-full object-cover" src={image} />
                    <button 
                      type="button"
                      onClick={() => handleDeleteImage(i)}
                      className="absolute top-1 right-1 bg-black/50 hover:bg-black/75 text-white rounded-full p-1 cursor-pointer transition-colors"
                    >
                      <span className="material-symbols-outlined text-[12px] font-bold">close</span>
                    </button>
                  </div>
                ))}

                <button 
                  type="button"
                  onClick={simulatePhotoUpload}
                  className="w-20 h-20 flex-shrink-0 bg-brand-surface-container hover:bg-zinc-200/60 transition-colors rounded-xl border border-brand-outline-variant border-dashed flex items-center justify-center text-zinc-500 cursor-pointer"
                >
                  <span className="material-symbols-outlined">add</span>
                </button>
              </div>
            </section>

            {/* Simulated Photo Picker Dialog */}
            {showPhotoPicker && (
              <div className="bg-black/40 fixed inset-0 z-50 flex items-center justify-center p-4">
                <motion.div 
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="bg-white rounded-3xl p-5 w-full max-w-sm space-y-4"
                >
                  <div className="flex justify-between items-center">
                    <h3 className="font-display font-bold text-sm text-brand-primary">Uploader une illustration</h3>
                    <button type="button" onClick={() => setShowPhotoPicker(false)}>
                      <span className="material-symbols-outlined text-gray-400">close</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {PRESET_ALERT_IMAGES.map((url, i) => (
                      <button 
                        key={i}
                        type="button"
                        onClick={() => handleAddPresetPhoto(url)}
                        className="h-16 rounded-xl overflow-hidden border hover:border-brand-ocean-blue active:scale-95 transition-all"
                      >
                        <img alt="Exemple d'œuvre" className="w-full h-full object-cover" src={url} />
                      </button>
                    ))}
                  </div>
                </motion.div>
              </div>
            )}

            {/* Media Section: Video */}
            <section className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-brand-on-surface-variant uppercase pl-1">
                Ajouter une vidéo
              </label>
              <div className="flex gap-2.5">
                <div className="flex-1 relative">
                  <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 text-sm">link</span>
                  <input 
                    id="complete-input-video"
                    type="url"
                    value={videoUrl}
                    onChange={e => setVideoUrl(e.target.value)}
                    placeholder="Lien YouTube ou Vimeo..."
                    className="w-full bg-white border border-brand-outline-variant rounded-2xl pl-10 pr-4 py-3.5 text-xs focus:border-brand-primary outline-none transition-all"
                  />
                </div>
                <button 
                  type="button"
                  onClick={() => {
                    if (videoUrl.trim()) {
                      setVideoFeedback('✓ Le lien vidéo a été associé avec succès.');
                      setVideoUrl('');
                    } else {
                      setVideoFeedback('Veuillez renseigner un lien de vidéo pour l\'associer.');
                    }
                    setTimeout(() => setVideoFeedback(null), 4000);
                  }}
                  className="bg-brand-surface-container hover:bg-zinc-200 border border-brand-outline-variant px-4 rounded-2xl active:scale-95 transition-all flex items-center justify-center cursor-pointer text-brand-primary"
                >
                  <span className="material-symbols-outlined font-semibold text-lg">cloud_upload</span>
                </button>
              </div>
              {videoFeedback && (
                <p className="text-[11px] text-brand-ocean-blue font-semibold pl-1 mt-1 animate-pulse">
                  {videoFeedback}
                </p>
              )}
            </section>

            {/* Useful Links Section */}
            <section className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-brand-on-surface-variant uppercase pl-1">
                Liens utiles (URLs)
              </label>
              
              <div className="flex flex-col gap-2">
                {links.map((link, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input 
                      type="url"
                      value={link}
                      onChange={e => handleUpdateLinkValue(idx, e.target.value)}
                      className="flex-1 bg-white border border-brand-outline-variant rounded-2xl px-4 py-3.5 text-xs focus:border-brand-primary outline-none transition-all"
                      placeholder="https://site.fr/infos-sup"
                    />
                    <button 
                      type="button"
                      onClick={() => handleDeleteLink(idx)}
                      className="p-3.5 text-brand-error hover:bg-red-50 rounded-2xl border border-brand-outline-variant transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  </div>
                ))}
              </div>

              <button 
                type="button"
                onClick={handleAddLink}
                className="mt-1.5 flex items-center gap-2 text-brand-ocean-blue font-bold text-xs hover:underline w-fit cursor-pointer pl-1"
              >
                <span className="material-symbols-outlined text-[16px]">add_circle</span>
                <span>Ajouter un lien supplémentaire</span>
              </button>
            </section>

          </div>
        </form>
      </main>

      {/* Save action floating bottom bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-brand-surface-light border-t border-brand-outline-variant p-4 z-40 max-w-md mx-auto shadow-xl">
        <button 
          id="btn-complete-submit"
          type="button"
          onClick={handleSave}
          className="w-full bg-brand-primary text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg active:scale-95 hover:bg-brand-primary-container transition-all cursor-pointer text-xs uppercase tracking-wider"
        >
          <span className="material-symbols-outlined text-md" style={{ fontVariationSettings: "'FILL' 1" }}>save</span>
          <span>Enregistrer les modifications</span>
        </button>
      </div>
    </motion.div>
  );
}
