import { Alert, User } from './types';
import { INITIAL_ALERTS, CURRENT_USER } from './data';
import { PRESET_ALERT_IMAGES } from './photos';

const isLegacyImage = (url: string) =>
  url.includes('unsplash.com') || url.includes('images.unsplash');

export function migrateUser(user: User): User {
  const isLegacyProfile =
    user.name === 'Jean-Noël' ||
    user.role === 'Administrateur Office' ||
    user.organisation.includes('Le Havre Étretat');

  const needsAvatarUpdate =
    isLegacyImage(user.avatar) ||
    user.avatar.includes('googleusercontent.com') ||
    user.avatar.includes('aida-public');

  if (isLegacyProfile) {
    return {
      ...CURRENT_USER,
      email: user.email.includes('regionlovers') ? CURRENT_USER.email : user.email,
      avatar: needsAvatarUpdate ? CURRENT_USER.avatar : user.avatar,
    };
  }

  if (needsAvatarUpdate) {
    return { ...user, avatar: CURRENT_USER.avatar };
  }
  return user;
}

/** Alertes hors sujet MuMa (ex. météo Cap d'Antifer) — à supprimer */
export const isOffTopicAlert = (alert: Alert): boolean => {
  const t = alert.title.toLowerCase();
  const c = alert.category
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  const l = alert.location.toLowerCase();
  const d = alert.description.toLowerCase();

  return (
    t.includes('antifer') ||
    t.includes('vent fort') ||
    l.includes('antifer') ||
    d.includes('antifer') ||
    (c.includes('securite') && c.includes('infrastructure'))
  );
};

export function migrateAlerts(alerts: Alert[]): Alert[] {
  return alerts.filter(a => !isOffTopicAlert(a)).map(alert => {
    if (alert.id === 'alert-2' && alert.source !== 'Facebook et site officiel') {
      alert = { ...alert, source: 'Facebook et site officiel' };
    }

    if (!alert.images.some(isLegacyImage)) return alert;

    const template = INITIAL_ALERTS.find(a => a.id === alert.id);
    if (template) {
      return { ...alert, images: [...template.images] };
    }

    return {
      ...alert,
      images: alert.images.map((url, i) =>
        isLegacyImage(url) ? PRESET_ALERT_IMAGES[i % PRESET_ALERT_IMAGES.length] : url
      ),
    };
  });
}
