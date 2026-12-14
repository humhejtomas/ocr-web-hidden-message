// Kde je web uložený na GitHubu. Admin sem ukládá hry, testy odsud čtou jejich seznam.
export const REPO = {
  owner: 'humhejtomas',
  name: 'ocr-web-hidden-message',
  branch: 'main',
};

/** Adresa webu na GitHub Pages (pro odkazy v adminu). */
export const SITE_URL = `https://${REPO.owner}.github.io/${REPO.name}/`;
