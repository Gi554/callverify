// Le site se lit sans ce script : il ajoute les mouvements, le calcul du prix et le message prêt à envoyer.
const un = (q, e = document) => e.querySelector(q);
const tous = (q, e = document) => [...e.querySelectorAll(q)];
const page = un('.site');
const fixe = matchMedia('(prefers-reduced-motion: reduce)').matches;
page.classList.add(fixe ? 'fixe' : 'anime');

// Résultats d'appel
const choix = tous('.eventail button');
const choisir = (b) => choix.forEach((x) => x.setAttribute('aria-pressed', x === b));
choix.forEach((b) => {
  b.addEventListener('click', () => choisir(b));
  b.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse' && innerWidth > 820) choisir(b);
  });
});

// Prix pour l'équipe
const curseur = un('.calcul input');
const prix = () => {
  const n = +curseur.value;
  un('.calcul label span').textContent = 'Vous avez ' + n + (n > 1 ? ' setters' : ' setter');
  un('.calcul output').textContent =
    String(n * 12500).replace(/\B(?=(\d{3})+$)/g, '\u00a0') + ' FCFA';
};
curseur.addEventListener('input', prix);
prix();

// Demande de démo : le message s'ouvre dans la messagerie du visiteur, rien n'est envoyé par le site.
un('.demo form').addEventListener('submit', (e) => {
  e.preventDefault();
  const lignes = [...new FormData(e.target)].filter(([, v]) => v).map(([k, v]) => k + ' : ' + v);
  const texte = 'Bonjour, je voudrais voir une démo d’Orvia.\r\n\r\n' + lignes.join('\r\n');
  location.href =
    'mailto:exosolutionquebec@gmail.com?subject=' +
    encodeURIComponent('Démo Orvia') +
    '&body=' +
    encodeURIComponent(texte);
});

// Les lettres sonnent l'une après l'autre
tous('.accueil h1 b').forEach((b, i) => b.style.setProperty('--i', i));
tous('.demo h2 b').forEach((b, i) => b.style.setProperty('--i', i * 3));

if (!fixe) {
  const vu = new IntersectionObserver(
    (x) => x.forEach((e) => e.isIntersecting && e.target.classList.add('vu')),
    { threshold: 0.3 },
  );
  vu.observe(un('.cordon'));

  // Chaque scène reçoit sa progression de 0 à 1, puis la rejoint en douceur.
  const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const fin = (x) => 1 - Math.pow(1 - x, 3);
  const doux = (x) => x * x * (3 - 2 * x);
  const etat = {};
  let encore = false;
  let pas = 1;
  const suivre = (cle, but) => {
    if (etat[cle] === undefined) return (etat[cle] = but);
    const ecart = but - etat[cle];
    if (Math.abs(ecart) < 0.0006) return (etat[cle] = but);
    encore = true;
    return (etat[cle] += ecart * pas);
  };
  const vols = [
    [-55, -60, -50],
    [-12, -110, 35],
    [18, -115, -40],
    [8, 105, 45],
    [60, -70, 70],
  ];
  const el = {
    scene: un('.scene'),
    lettres: tous('.accueil h1 span'),
    fond: un('.accueil .fond'),
    rangs: tous('.rang').map((r) => ({
      r,
      img: un('.photo img', r),
      titre: un('h3', r),
      carte: un('.carte', r),
    })),
    quebec: un('.quebec'),
    ciel: un('.quebec .photo'),
    texteQuebec: un('.quebec .dedans'),
    villes: tous('.quebec h2 span'),
    tarifs: un('.tarifs'),
    combien: un('.tarifs h2'),
    offre: un('.offre'),
    etiquette: un('.etiquette'),
    questions: un('.questions'),
    visage: un('.questions .photo img'),
  };
  const haut = (e) => e.getBoundingClientRect().top;
  const bouger = () => {
    const H = innerHeight;
    const L = page.clientWidth;
    const petit = L <= 820;
    const h = suivre('accueil', borne(-haut(el.scene) / (petit ? 560 : H * 0.75)));
    const p = doux(h);
    el.lettres.forEach((e, i) => {
      const [x, y, a] = vols[i];
      e.style.transform = h
        ? `translate(${(x * p * L) / 100}px, ${(y * p * H) / 100}px) rotate(${a * p}deg) scale(${1 + p * 0.4})`
        : '';
    });
    el.fond.style.transform = petit ? '' : `scale(${1 + p * 0.18})`;
    const hauts = el.rangs.map(({ r }) => haut(r));
    el.rangs.forEach(({ r, img, titre, carte }, i) => {
      const a = suivre('arrive' + i, borne(1 - hauts[i] / H));
      const s = petit || i === 2 ? 0 : suivre('part' + i, borne(1 - hauts[i + 1] / H));
      const d = i % 2 ? 1 : -1;
      r.style.transform = s ? `rotate(${d * doux(s) * 3.5}deg) scale(${1 - doux(s) * 0.1})` : '';
      img.style.transform = `translateX(${-d * (1 - fin(a)) * (petit ? 8 : 18)}%) scale(${1.4 - 0.4 * fin(a)})`;
      titre.style.transform = `translateX(${d * (1 - fin(a)) * -22}cqw)`;
      carte.style.transform = `rotate(${Math.sin(a * 7) * (1 - a) * 14}deg)`;
    });
    const q = suivre('quebec', borne((H - haut(el.quebec)) / (H * 0.95)));
    el.ciel.style.clipPath = q < 1 ? `circle(${9 + fin(q) * 62}% at ${20 + 30 * q}% 50%)` : '';
    const v = 1 - fin(suivre('villes', borne((H - haut(el.texteQuebec)) / (H * 0.55))));
    el.villes.forEach((e, i) => (e.style.transform = `translateX(${(i ? 1 : -1) * v * 32}cqw)`));
    const t = 1 - fin(suivre('tarifs', borne((H - haut(el.tarifs)) / (H * 0.8))));
    el.combien.style.transform = `translateX(${t * 30}cqw) rotate(${t * 6}deg)`;
    const o = 1 - fin(suivre('offre', borne((H - haut(el.offre)) / (H * 0.7))));
    el.etiquette.style.transform = `translateY(${o * 140}px)`;
    const g = suivre('questions', borne(haut(el.questions) / H, -1, 1));
    el.visage.style.transform = `scale(1.18) translateY(${g * 6}%)`;
  };
  let image = 0;
  let avant = 0;
  const trame = (n) => {
    pas = 1 - Math.exp(-(avant ? Math.min(50, n - avant) : 16) / 130);
    avant = n;
    encore = false;
    bouger();
    if (encore) image = requestAnimationFrame(trame);
    else image = avant = 0;
  };
  const lancer = () => {
    if (!image) image = requestAnimationFrame(trame);
  };
  addEventListener('scroll', lancer, { passive: true });
  addEventListener('resize', lancer);
  bouger();
}
