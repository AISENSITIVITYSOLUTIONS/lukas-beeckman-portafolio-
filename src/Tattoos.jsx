import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { tatuajes } from './data/tatuajes';

const text = {
  es: {
    eyebrow: 'Tatuajes',
    title: 'La misma mirada, sobre la piel.',
    piece: 'Tatuaje',
    open: 'Ampliar',
    zone: 'Zona',
    date: 'Fecha',
    price: 'Precio',
    close: 'Cerrar',
    previous: 'Anterior',
    next: 'Siguiente',
    zones: { costado: 'Costado', espalda: 'Espalda', antebrazo: 'Antebrazo', brazo: 'Brazo', pierna: 'Pierna', mano: 'Mano', hombro: 'Hombro y brazo', abdomen: 'Abdomen', pecho: 'Pecho' },
    full: 'Ver en alta resolución',
  },
  en: {
    eyebrow: 'Tattoos',
    title: 'The same gaze, on skin.',
    piece: 'Tattoo',
    open: 'Enlarge',
    zone: 'Placement',
    date: 'Date',
    price: 'Price',
    close: 'Close',
    previous: 'Previous',
    next: 'Next',
    zones: { costado: 'Side', espalda: 'Back', antebrazo: 'Forearm', brazo: 'Arm', pierna: 'Leg', mano: 'Hand', hombro: 'Shoulder and arm', abdomen: 'Abdomen', pecho: 'Chest' },
    full: 'View in high resolution',
  },
  fr: {
    eyebrow: 'Tatouages',
    title: 'Le même regard, sur la peau.',
    piece: 'Tatouage',
    open: 'Agrandir',
    zone: 'Emplacement',
    date: 'Date',
    price: 'Prix',
    close: 'Fermer',
    previous: 'Précédent',
    next: 'Suivant',
    zones: { costado: 'Flanc', espalda: 'Dos', antebrazo: 'Avant-bras', brazo: 'Bras', pierna: 'Jambe', mano: 'Main', hombro: 'Épaule et bras', abdomen: 'Abdomen', pecho: 'Poitrine' },
    full: 'Voir en haute résolution',
  },
};

export function Tattoos({ lang, formatPrice, translateDate }) {
  const t = text[lang];
  const [index, setIndex] = useState(null);
  const open = index !== null;

  const move = (step) => setIndex((current) => (current + step + tatuajes.length) % tatuajes.length);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') setIndex(null);
      if (event.key === 'ArrowLeft') move(-1);
      if (event.key === 'ArrowRight') move(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const items = tatuajes.map((item) => ({
    ...item,
    title: item.nombre || `${t.piece} ${item.id}`,
    zone: t.zones[item.zona],
    date: item.fecha && translateDate(item.fecha, lang),
    price: item.precio && formatPrice(item.precio, lang),
  }));
  const selected = open ? items[index] : null;

  return (
    <section className="section" id="tatuajes">
      <div className="section-heading compact">
        <p className="eyebrow">{t.eyebrow}</p>
        <h2>{t.title}</h2>
      </div>
      <div className="tattoo-grid">
        {items.map((item, position) => (
          <button key={item.id} className="tattoo-card" onClick={() => setIndex(position)} aria-label={`${t.open}: ${item.title}, ${item.zone}`}>
            <img src={item.fotos[0].mini} alt="" width="900" height="1200" loading="lazy" />
            <span className="tattoo-title">{item.title}</span>
            <small>{[item.zone, item.date].filter(Boolean).join(' · ')}</small>
            {item.price && <small className="tattoo-price">{item.price}</small>}
          </button>
        ))}
      </div>

      {selected && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={selected.title} onClick={(event) => event.target === event.currentTarget && setIndex(null)}>
          <div className="modal">
            <button className="close" onClick={() => setIndex(null)} aria-label={t.close} autoFocus><X size={20} /></button>
            <div className="modal-art tattoo-photos">
              {selected.fotos.map(({ hd, mini }) => (
                <a key={hd} href={hd} target="_blank" rel="noreferrer" title={t.full}>
                  <img src={hd} srcSet={`${mini} 900w, ${hd} 2400w`} sizes="(max-width: 980px) 100vw, 62vh" width="2400" height="3200" alt={`${selected.title}, ${selected.zone}`} />
                </a>
              ))}
            </div>
            <aside className="modal-info">
              <p className="eyebrow">{t.eyebrow}</p>
              <h2>{selected.title}</h2>
              <dl>
                <div><dt>{t.zone}</dt><dd>{selected.zone}</dd></div>
                {selected.date && <div><dt>{t.date}</dt><dd>{selected.date}</dd></div>}
                {selected.price && <div><dt>{t.price}</dt><dd>{selected.price}</dd></div>}
              </dl>
              <div className="modal-nav">
                <button onClick={() => move(-1)}><ArrowLeft size={18} /> {t.previous}</button>
                <button onClick={() => move(1)}>{t.next} <ArrowRight size={18} /></button>
              </div>
            </aside>
          </div>
        </div>
      )}
    </section>
  );
}
