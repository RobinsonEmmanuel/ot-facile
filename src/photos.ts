/** Photos réelles — Le Havre, MuMa, profil */
export const PHOTOS = {
  otFacileLogo: '/logo-ot-facile.png',
  otFacileLogoDark: '/logo-ot-facile-dark.png',
  profile: '/photos/manu-profile.jpg',
  leHavrePort: '/photos/le-havre-port.jpg',
  mumaGalerie: '/photos/muma-galerie.jpg',
  mumaVueMer: '/photos/muma-vue-mer.jpg',
} as const;

export const PRESET_ALERT_IMAGES: string[] = [
  PHOTOS.mumaGalerie,
  PHOTOS.mumaVueMer,
  PHOTOS.leHavrePort,
  PHOTOS.mumaVueMer,
];
