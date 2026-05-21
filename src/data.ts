import { Alert, User } from './types';
import { PHOTOS } from './photos';

export const INITIAL_ALERTS: Alert[] = [
  {
    id: 'alert-1',
    source: 'Facebook',
    detectedDate: 'Détecté le 20/05/26',
    category: 'Exposition temporaire',
    title: 'Monet au Havre',
    datesText: '05 juin — 27 sept. 2026',
    dateDebut: '2026-06-05',
    dateFin: '2026-09-27',
    description: 'Rétrospective Monet / Le Havre · œuvres inédites au MuMa.',
    location: 'MuMa, Le Havre',
    tag: 'Alerte Détectée',
    images: [PHOTOS.mumaGalerie, PHOTOS.mumaVueMer],
    links: ['https://www.muma-lehavre.fr/fr/expositions'],
    status: 'pending'
  },
  {
    id: 'alert-2',
    source: 'Facebook et site officiel',
    detectedDate: 'Détecté le 19/05/26',
    category: 'Fermeture exceptionnelle',
    title: 'Installation Exposition Claude Monet',
    datesText: 'du 1er au 4 juin',
    dateDebut: '2026-06-01',
    dateFin: '2026-06-04',
    description: 'Fermeture exceptionnelle pour installation de l\'exposition Claude Monet.',
    location: 'MuMa, Le Havre',
    tag: 'Alerte Détectée',
    images: [PHOTOS.mumaGalerie],
    links: ['https://www.lhe-tourisme.fr/fermeture-monet'],
    status: 'pending'
  },
  {
    id: 'alert-3',
    source: 'Google places',
    detectedDate: 'Détecté le 18/05/26',
    category: 'Horaires',
    title: 'Passage aux horaires d\'été',
    datesText: 'À partir du 21 juin',
    dateDebut: '2026-06-21',
    dateFin: '2026-09-21',
    description: 'Passage aux horaires d\'été · fermeture à 19h.',
    location: 'Office de Tourisme, Le Havre',
    tag: 'Information Détectée',
    images: [PHOTOS.leHavrePort],
    links: [],
    status: 'pending'
  }
];

export const SIMULATED_ALERT_DUFY: Omit<Alert, 'id' | 'status'> = {
  source: 'Presse',
  detectedDate: 'Détecté à l\'instant',
  category: 'Acquisition',
  title: 'Acquisition d\'une œuvre de Raoul Dufy',
  datesText: 'Mai 2026',
  dateDebut: '2026-05-01',
  dateFin: '2026-05-31',
  description: 'Nouvelle acquisition · œuvre de Raoul Dufy · collections permanentes du MuMa.',
  location: 'MuMa, Le Havre',
  tag: 'Information Détectée',
  images: [PHOTOS.mumaVueMer, PHOTOS.mumaGalerie],
  links: ['https://www.muma-lehavre.fr/fr/actualites'],
};

export const CURRENT_USER: User = {
  name: 'Emmanuel',
  role: 'Directeur du MuMa',
  email: 'emmanuel.robinson@muma-lehavre.fr',
  avatar: PHOTOS.profile,
  organisation: 'MuMa — Musée d\'art moderne André Malraux',
  initials: 'EM',
};
