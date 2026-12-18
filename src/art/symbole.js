// Inventar-Symbole (16 × 16). Themen sehen aus wie Sprechblasen.
import { leinwand, R, P, linie, kreis, ellipse, umriss } from '../engine/pixel.js';

function blase(x) {
  R(x, '#f4efe6', 1, 2, 14, 10);
  R(x, '#f4efe6', 2, 1, 12, 12);
  R(x, '#f4efe6', 4, 13, 3, 1);
  R(x, '#f4efe6', 3, 14, 2, 1);
  R(x, '#ddd5c6', 2, 12, 12, 1);
}

const MALER = {
  staubwedel(x) {
    linie(x, '#7a4a2a', 3, 14, 9, 6);
    linie(x, '#5a3420', 4, 14, 10, 6);
    kreis(x, '#c8323c', 11, 4, 3);
    P(x, '#e7b84a', 9, 2); P(x, '#3d6db5', 13, 3); P(x, '#3f8f4a', 12, 6); P(x, '#e7b84a', 13, 6);
    P(x, '#f08a50', 10, 5);
  },
  zuckerstange(x) {
    for (let i = 0; i < 10; i++) R(x, i % 3 === 0 ? '#c8323c' : '#f4efe6', 9, 5 + i, 2, 1);
    R(x, '#f4efe6', 5, 2, 5, 2); R(x, '#c8323c', 7, 2, 1, 2);
    R(x, '#f4efe6', 4, 3, 2, 3); R(x, '#c8323c', 4, 5, 2, 1);
    R(x, '#c8323c', 10, 3, 1, 2);
  },
  kurbel(x) {
    R(x, '#c9962a', 3, 3, 2, 9);
    R(x, '#c9962a', 3, 10, 9, 2);
    R(x, '#e7c35a', 3, 3, 1, 8);
    R(x, '#7a4a2a', 11, 7, 2, 6);
    kreis(x, '#c9962a', 4, 3, 1);
  },
  maus(x) {
    R(x, '#9aa0a8', 3, 7, 9, 5); R(x, '#c0c6cc', 4, 7, 5, 1);
    R(x, '#9aa0a8', 12, 9, 1, 2); P(x, '#e58fb0', 13, 9); P(x, '#1a1212', 10, 8);
    R(x, '#9aa0a8', 9, 5, 2, 2);
    R(x, '#7a7f86', 1, 10, 2, 1);
    R(x, '#2a2a2a', 4, 12, 1, 1); R(x, '#2a2a2a', 10, 12, 1, 1);
  },
  maus_auf(x) {
    MALER.maus(x);
    R(x, '#e7b84a', 6, 3, 1, 4); R(x, '#e7b84a', 4, 2, 5, 1);
    P(x, '#fff2b0', 1, 5); P(x, '#fff2b0', 2, 4); P(x, '#fff2b0', 14, 5);
  },
  formular(x) {
    R(x, '#f4efe6', 3, 1, 10, 14);
    R(x, '#ddd5c6', 3, 14, 10, 1);
    for (let j = 4; j < 13; j += 2) R(x, '#9a9080', 5, j, 6, 1);
    R(x, '#3a3550', 5, 2, 6, 1);
  },
  formular_gestempelt(x) {
    MALER.formular(x);
    kreis(x, '#c8323c', 10, 11, 2);
    P(x, '#f4efe6', 10, 11);
  },
  passierschein(x) {
    MALER.formular(x);
    kreis(x, '#c8323c', 10, 11, 2);
    R(x, '#e7b84a', 4, 11, 3, 3);
    P(x, '#fff2b0', 5, 11);
  },
  zimtstange(x) {
    R(x, '#8a4a22', 2, 6, 12, 4);
    R(x, '#b06a32', 2, 6, 12, 1);
    R(x, '#6a3416', 2, 9, 12, 1);
    R(x, '#d08a4a', 13, 6, 1, 4);
    P(x, '#6a3416', 13, 8);
  },
  teig(x) {
    kreis(x, '#e8cf9a', 8, 9, 5);
    R(x, '#f6e4b8', 5, 6, 4, 2);
    P(x, '#cfb27a', 10, 12); P(x, '#cfb27a', 6, 11);
  },
  teigstempel_weich(x) {
    kreis(x, '#e8cf9a', 8, 9, 5);
    R(x, '#f6e4b8', 5, 6, 3, 1);
    // Sternabdruck
    R(x, '#c9a86a', 7, 6, 2, 7); R(x, '#c9a86a', 5, 8, 6, 2);
    P(x, '#c9a86a', 6, 11); P(x, '#c9a86a', 10, 11);
  },
  stempel(x) {
    R(x, '#a8622a', 6, 2, 4, 7);
    R(x, '#c88040', 6, 2, 1, 7);
    kreis(x, '#a8622a', 8, 2, 2);
    R(x, '#8a4a22', 3, 9, 10, 4);
    R(x, '#c88040', 3, 9, 10, 1);
    R(x, '#f4efe6', 7, 11, 2, 1);
  },
  teigreste(x) {
    kreis(x, '#e8cf9a', 5, 10, 2);
    kreis(x, '#e8cf9a', 11, 9, 2);
    kreis(x, '#e8cf9a', 8, 5, 1);
    P(x, '#f6e4b8', 4, 9); P(x, '#f6e4b8', 10, 8);
  },
  lebkuchen(x) {
    kreis(x, '#9a5a2a', 5, 6, 3);
    kreis(x, '#9a5a2a', 10, 6, 3);
    for (let j = 0; j < 6; j++) R(x, '#9a5a2a', 3 + j, 8 + j, 11 - j * 2, 1);
    linie(x, '#f4efe6', 4, 6, 7, 9);
    linie(x, '#f4efe6', 11, 6, 8, 9);
    P(x, '#c8323c', 7, 6); P(x, '#3f8f4a', 9, 6);
  },
  laterne(x) {
    R(x, '#3a3a3a', 6, 1, 4, 1); R(x, '#3a3a3a', 7, 0, 2, 1);
    R(x, '#4a4a4a', 4, 2, 8, 2);
    R(x, '#7a8a90', 5, 4, 6, 8);
    R(x, '#a8b8c0', 6, 5, 1, 6);
    R(x, '#4a4a4a', 4, 12, 8, 2);
    R(x, '#4a4a4a', 5, 4, 1, 8); R(x, '#4a4a4a', 10, 4, 1, 8);
  },
  kellerschluessel(x) {
    kreis(x, '#c9962a', 5, 5, 3);
    R(x, '#3a2a18', 4, 4, 2, 2);
    R(x, '#c9962a', 7, 7, 7, 2);
    R(x, '#c9962a', 11, 9, 1, 3); R(x, '#c9962a', 13, 9, 1, 2);
    P(x, '#e7c35a', 4, 3);
  },
  fips(x) {
    R(x, '#f2c29c', 4, 7, 8, 7);
    R(x, '#e0c070', 4, 7, 8, 1);
    P(x, '#1a1212', 6, 9); P(x, '#1a1212', 10, 9);
    P(x, '#e98a86', 5, 11); P(x, '#e98a86', 11, 11);
    R(x, '#8a3a32', 7, 12, 3, 1);
    R(x, '#f4efe6', 3, 5, 10, 2);
    R(x, '#3d6db5', 4, 3, 8, 2); R(x, '#3d6db5', 6, 1, 5, 2); R(x, '#3d6db5', 10, 0, 3, 1);
    R(x, '#f4efe6', 13, 0, 2, 2);
    P(x, '#f2c29c', 3, 8); P(x, '#f2c29c', 12, 8); P(x, '#f2c29c', 2, 7); P(x, '#f2c29c', 13, 7);
  },
  waermflasche(x) {
    R(x, '#c8323c', 3, 5, 10, 9);
    R(x, '#c8323c', 4, 4, 8, 11);
    R(x, '#e04a4a', 4, 5, 2, 8);
    R(x, '#8e1f2b', 6, 1, 4, 3);
    for (let j = 7; j < 13; j += 2) R(x, '#a02530', 6, j, 5, 1);
    P(x, '#ffd0a0', 13, 3); P(x, '#ffd0a0', 14, 1);
  },
  lametta(x) {
    for (let i = 0; i < 12; i++) {
      const y = 4 + Math.round(Math.sin(i * 0.9) * 2);
      R(x, i % 3 === 0 ? '#ffffff' : '#c8ccd8', 2 + i, y, 1, 8 + (i % 3));
    }
    P(x, '#ffffff', 5, 3); P(x, '#ffffff', 11, 13);
  },
  wunschbuch_leer(x) {
    R(x, '#6a1e2a', 2, 3, 12, 11);
    R(x, '#8a2a3a', 3, 4, 10, 9);
    R(x, '#e7b84a', 6, 6, 4, 4);
    R(x, '#f4efe6', 13, 4, 1, 9);
    R(x, '#3a3a3a', 10, 2, 3, 1);
  },
  wunschbuch(x) {
    R(x, '#6a1e2a', 2, 3, 12, 11);
    R(x, '#8a2a3a', 3, 4, 10, 9);
    R(x, '#e7b84a', 6, 6, 4, 4);
    R(x, '#f4efe6', 13, 3, 2, 11);
    P(x, '#fff2b0', 7, 7);
    P(x, '#fff2b0', 1, 2); P(x, '#fff2b0', 14, 1);
  },
  schlittenzeichnung(x) {
    R(x, '#e8dcc0', 1, 3, 14, 10);
    R(x, '#d8c8a8', 1, 12, 14, 1);
    linie(x, '#3a3550', 3, 10, 11, 10);
    linie(x, '#3a3550', 11, 10, 13, 7);
    R(x, '#3a3550', 4, 6, 7, 3);
  },
  laterne_an(x) {
    R(x, '#3a3a3a', 6, 1, 4, 1); R(x, '#3a3a3a', 7, 0, 2, 1);
    R(x, '#4a4a4a', 4, 2, 8, 2);
    R(x, '#ffe08a', 5, 4, 6, 8);
    R(x, '#fff4c0', 7, 6, 2, 4);
    R(x, '#f08a30', 7, 9, 2, 2);
    R(x, '#4a4a4a', 4, 12, 8, 2);
    R(x, '#4a4a4a', 5, 4, 1, 8); R(x, '#4a4a4a', 10, 4, 1, 8);
    P(x, '#fff2b0', 2, 5); P(x, '#fff2b0', 13, 6);
  },
  salz(x) {
    R(x, '#d8c8a8', 3, 4, 10, 10);
    R(x, '#e8dcc0', 4, 5, 8, 8);
    R(x, '#b8a888', 5, 2, 6, 2);
    R(x, '#3d6db5', 5, 8, 6, 3);
    R(x, '#f4efe6', 6, 9, 4, 1);
  },
  gluekshammer(x) {
    linie(x, '#7a4a2a', 3, 14, 10, 7);
    linie(x, '#5a3420', 4, 14, 11, 7);
    R(x, '#6a6a72', 8, 2, 7, 5);
    R(x, '#9a9aa2', 8, 2, 7, 1);
    P(x, '#e7b84a', 11, 4);
    kreis(x, '#e7b84a', 4, 13, 1);
  },
  tee_heiss(x) {
    R(x, '#e8dcc0', 3, 7, 9, 7);
    R(x, '#e8dcc0', 12, 8, 2, 4);
    R(x, '#8a4a22', 4, 7, 7, 2);
    R(x, '#c8323c', 4, 11, 7, 1);
    P(x, '#ffffff', 5, 5); P(x, '#ffffff', 6, 3); P(x, '#ffffff', 9, 4); P(x, '#ffffff', 8, 2);
  },
  tee_kalt(x) {
    R(x, '#e8dcc0', 3, 7, 9, 7);
    R(x, '#e8dcc0', 12, 8, 2, 4);
    R(x, '#6a4a32', 4, 7, 7, 2);
    R(x, '#3d6db5', 4, 11, 7, 1);
  },
  kufe(x) {
    for (let i = 0; i < 13; i++) {
      const hoch = i > 9 ? (i - 9) * 2 : 0;
      R(x, '#9a9aa2', 1 + i, 11 - hoch, 1, 2);
      P(x, '#d8d8e0', 1 + i, 11 - hoch);
    }
    R(x, '#6a4428', 4, 7, 2, 4); R(x, '#6a4428', 9, 7, 2, 4);
    P(x, '#ffffff', 3, 11); P(x, '#ffffff', 8, 11);
  },
  gloeckchen(x) {
    R(x, '#c9962a', 7, 1, 2, 2);
    R(x, '#e7b84a', 5, 3, 6, 3);
    R(x, '#e7b84a', 4, 6, 8, 4);
    R(x, '#e7b84a', 3, 10, 10, 2);
    R(x, '#fff2b0', 6, 4, 1, 5);
    R(x, '#a8781a', 3, 11, 10, 1);
    R(x, '#8a6a2a', 7, 12, 2, 2);
    P(x, '#fff2b0', 13, 3); P(x, '#fff2b0', 14, 5);
  },
  moos(x) {
    for (let i = 0; i < 12; i++) {
      const h = 3 + Math.round(Math.abs(Math.sin(i * 1.7)) * 4);
      R(x, i % 2 ? '#3e8a3a' : '#2e6a2e', 2 + i, 13 - h, 1, h);
    }
    R(x, '#2e5a2a', 2, 12, 12, 2);
    P(x, '#8ac85a', 5, 7); P(x, '#8ac85a', 10, 6); P(x, '#8ac85a', 8, 9);
  },
  lockglocke(x) {
    MALER.gloeckchen(x);
    for (let i = 0; i < 12; i++) P(x, i % 2 ? '#3e8a3a' : '#2e6a2e', 2 + i, 9 + (i % 3));
    R(x, '#2e6a2e', 3, 8, 3, 2); R(x, '#3e8a3a', 10, 7, 3, 3);
  },
  geschenk_puppe(x) {
    R(x, '#c8323c', 2, 5, 12, 10);
    R(x, '#e04a4a', 2, 5, 12, 1);
    R(x, '#e7b84a', 7, 5, 2, 10);
    R(x, '#e7b84a', 2, 9, 12, 1);
    R(x, '#e7b84a', 4, 2, 3, 3); R(x, '#e7b84a', 9, 2, 3, 3);
    R(x, '#f4efe6', 11, 11, 4, 4);
  },
  sternenprojektor(x) {
    R(x, '#3a3550', 3, 11, 10, 4);
    ellipse(x, '#2a3a6a', 8, 9, 5, 4);
    R(x, '#3a3550', 3, 11, 10, 1);
    P(x, '#fff2b0', 6, 7); P(x, '#fff2b0', 9, 8); P(x, '#ffffff', 8, 6); P(x, '#fff2b0', 11, 9);
    P(x, '#fff2b0', 2, 2); P(x, '#ffffff', 13, 1); P(x, '#fff2b0', 8, 2);
  },
  geschenk_richtig(x) {
    R(x, '#3d6db5', 2, 5, 12, 10);
    R(x, '#5a8ad0', 2, 5, 12, 1);
    R(x, '#e7b84a', 7, 5, 2, 10);
    R(x, '#e7b84a', 2, 9, 12, 1);
    R(x, '#e7b84a', 4, 2, 3, 3); R(x, '#e7b84a', 9, 2, 3, 3);
    P(x, '#fff2b0', 4, 12); P(x, '#fff2b0', 11, 7); P(x, '#2a4a8a', 5, 7); P(x, '#2a4a8a', 12, 13);
  },
  t_wunsch(x) {
    blase(x);
    R(x, '#3a3550', 4, 5, 8, 6);
    P(x, '#fff2b0', 6, 6); P(x, '#fff2b0', 9, 8); P(x, '#fff2b0', 7, 9); P(x, '#ffffff', 10, 6);
  },
  // Kapitel 4
  waermflasche_kalt(x) {
    R(x, '#9a5a6a', 3, 5, 10, 9);
    R(x, '#9a5a6a', 4, 4, 8, 11);
    R(x, '#b07a8a', 4, 5, 2, 8);
    R(x, '#6a3a4a', 6, 1, 4, 3);
    for (let j = 7; j < 13; j += 2) R(x, '#804a5a', 6, j, 5, 1);
    P(x, '#cfe6f4', 3, 4); P(x, '#ffffff', 12, 6); P(x, '#cfe6f4', 11, 13); R(x, '#e6f4fc', 4, 14, 3, 1);
  },
  kakao_heiss(x) {
    R(x, '#3d6db5', 3, 7, 9, 7);
    R(x, '#3d6db5', 12, 8, 2, 4);
    R(x, '#6a3a1a', 4, 7, 7, 2);
    R(x, '#f4efe6', 5, 11, 2, 1); R(x, '#f4efe6', 8, 11, 2, 1);
    P(x, '#ffffff', 5, 5); P(x, '#ffffff', 6, 3); P(x, '#ffffff', 9, 4); P(x, '#ffffff', 8, 2);
  },
  kakao_kalt(x) {
    R(x, '#3d6db5', 3, 7, 9, 7);
    R(x, '#3d6db5', 12, 8, 2, 4);
    R(x, '#8a6a5a', 4, 7, 7, 2);
    R(x, '#cfe6f4', 4, 7, 3, 1); P(x, '#ffffff', 9, 7);
  },
  zuegel(x) {
    linie(x, '#8a4a22', 1, 3, 7, 9);
    linie(x, '#8a4a22', 7, 9, 14, 4);
    linie(x, '#6a3416', 1, 4, 7, 10);
    linie(x, '#6a3416', 7, 10, 14, 5);
    R(x, '#c8323c', 5, 10, 5, 4); P(x, '#e7b84a', 7, 11);
    P(x, '#e7b84a', 3, 5); P(x, '#e7b84a', 12, 6);
  },
  hufeisen(x) {
    R(x, '#8a8a92', 3, 3, 3, 10); R(x, '#8a8a92', 10, 3, 3, 10);
    R(x, '#8a8a92', 4, 12, 8, 2); R(x, '#8a8a92', 5, 13, 6, 1);
    R(x, '#c8c8d0', 3, 3, 1, 9); R(x, '#c8c8d0', 10, 3, 1, 9);
    P(x, '#2a2a32', 4, 5); P(x, '#2a2a32', 11, 5); P(x, '#2a2a32', 4, 9); P(x, '#2a2a32', 11, 9);
  },
  eiszapfen(x) {
    for (let j = 0; j < 14; j++) {
      const w = Math.max(1, 5 - Math.floor(j / 3));
      R(x, '#a8d0ea', 8 - Math.floor(w / 2), 1 + j, w, 1);
    }
    R(x, '#e6f4fc', 7, 2, 1, 8); P(x, '#ffffff', 8, 3);
  },
  eislinse(x) {
    ellipse(x, '#a8d0ea', 8, 8, 6, 5);
    ellipse(x, '#cfe6f4', 7, 7, 4, 3);
    R(x, '#ffffff', 5, 5, 2, 1); P(x, '#ffffff', 4, 6);
    P(x, '#fff2b0', 13, 2); P(x, '#fff2b0', 2, 13);
  },
  t_losung(x) {
    blase(x);
    R(x, '#6a1e2a', 4, 3, 8, 8);
    R(x, '#e8dcc0', 5, 4, 6, 6);
    R(x, '#8a7a60', 6, 5, 4, 1); R(x, '#8a7a60', 6, 7, 3, 1); R(x, '#8a7a60', 6, 9, 4, 1);
  },
  t_sternbilder(x) {
    R(x, '#2a3458', 1, 2, 14, 10);
    R(x, '#2a3458', 2, 1, 12, 12);
    R(x, '#2a3458', 4, 13, 3, 1);
    R(x, '#2a3458', 3, 14, 2, 1);
    linie(x, '#6a7ab0', 3, 4, 6, 8); linie(x, '#6a7ab0', 6, 8, 11, 5); linie(x, '#6a7ab0', 11, 5, 12, 10);
    P(x, '#fff8d0', 3, 4); P(x, '#fff8d0', 6, 8); P(x, '#fff8d0', 11, 5); P(x, '#fff8d0', 12, 10); P(x, '#ffffff', 8, 2);
  },
  t_reim(x) {
    blase(x);
    R(x, '#3a3550', 4, 4, 2, 5); kreis(x, '#3a3550', 4, 9, 1);
    R(x, '#3a3550', 9, 3, 2, 5); kreis(x, '#3a3550', 9, 8, 1);
    R(x, '#3a3550', 5, 3, 5, 1);
    P(x, '#e7b84a', 12, 10);
  },
  // Themen
  t_hilferuf(x) {
    blase(x);
    R(x, '#c8323c', 7, 3, 2, 6);
    R(x, '#c8323c', 7, 10, 2, 2);
  },
  t_baum(x) {
    blase(x);
    for (let j = 0; j < 8; j++) R(x, '#2e6a4a', 8 - Math.floor(j / 2), 3 + j, 1 + Math.floor(j / 2) * 2, 1);
    R(x, '#5a3420', 7, 11, 2, 1);
    R(x, '#a8d0ea', 5, 7, 7, 1); P(x, '#ffffff', 6, 6);
  },
  t_eulennest(x) {
    blase(x);
    ellipse(x, '#6a4a2a', 8, 8, 5, 2);
    P(x, '#e7b84a', 6, 6); P(x, '#c8c8d0', 9, 6); P(x, '#ffffff', 10, 5);
    R(x, '#8a6a4a', 5, 3, 3, 2); P(x, '#fff2b0', 6, 3);
  },
  t_maus(x) {
    blase(x);
    R(x, '#9aa0a8', 4, 6, 7, 4); P(x, '#1a1212', 9, 7); P(x, '#e58fb0', 11, 8);
    R(x, '#9aa0a8', 7, 4, 2, 2);
    R(x, '#e7b84a', 5, 3, 1, 3);
  },
  t_zimt(x) {
    blase(x);
    R(x, '#8a4a22', 3, 6, 10, 3);
    R(x, '#b06a32', 3, 6, 10, 1);
    R(x, '#c8323c', 11, 2, 1, 2); P(x, '#c8323c', 11, 5);
  },
  t_bart(x) {
    blase(x);
    R(x, '#f2c29c', 5, 3, 6, 3);
    P(x, '#1a1212', 6, 4); P(x, '#1a1212', 9, 4);
    R(x, '#b0aaa0', 4, 6, 8, 2);
    R(x, '#b0aaa0', 5, 8, 6, 2);
    R(x, '#b0aaa0', 6, 10, 4, 1);
    P(x, '#e7b84a', 12, 3); P(x, '#e7b84a', 13, 5);
  },
};

const cache = {};
export function symbol(name) {
  if (!cache[name]) {
    const { c, x } = leinwand(16, 16);
    (MALER[name] || MALER.formular)(x);
    cache[name] = umriss(c);
  }
  return cache[name];
}

// Kapitel und Minispiele können eigene Symbole anmelden, ohne diese Datei anzufassen:
//   neueSymbole({ brot(x) { … } });  (16 × 16, Umriss kommt automatisch)
export function neueSymbole(maler) { Object.assign(MALER, maler); }
