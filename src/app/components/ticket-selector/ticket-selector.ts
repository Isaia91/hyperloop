import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { DataService } from '../../services/data.service';
import { Commune } from '../../models/commune.model';
import { Classe } from '../../models/classe.model';
import { Ligne } from '../../models/ligne.model';
import { CommonModule } from '@angular/common';
import { MapTrajetComponent } from '../map-trajet/map-trajet';


type PrixForm = {
  ligne: FormControl<string | null>;
  depart: FormControl<string | null>;
  arrivee: FormControl<string | null>;
  classe: FormControl<string | null>;
  horaire: FormControl<string | null>;
};

@Component({
  selector: 'app-ticket-selector',
  templateUrl: './ticket-selector.html',
  imports: [CommonModule, ReactiveFormsModule, MapTrajetComponent],
  standalone: true
})
export class TicketSelectorComponent implements OnInit {
  form: FormGroup<PrixForm>;
  lignes: Ligne[] = [];
  villes: string[] = [];
  communes: Commune[] = [];
  classes: Classe[] = [];
  horaires: string[] = [];

  constructor(
    private fb: FormBuilder,
    private dataService: DataService
  ) {
    this.form = this.fb.group<PrixForm>({
      ligne: this.fb.control<string | null>(null),
      depart: this.fb.control<string | null>(null),
      arrivee: this.fb.control<string | null>(null),
      classe: this.fb.control<string | null>(null),
      horaire: this.fb.control<string | null>(null),
    });
  }

  get coordsVilles(): Record<string, [number, number]> {
    // Construit dynamiquement depuis this.communes
    const map: Record<string, [number, number]> = {};
    for (const c of this.communes) {
      if (!c?.Nom || !c?.Coordonnees) continue;
      const parts = c.Coordonnees.split(',').map(Number);
      if (parts.length !== 2 || Number.isNaN(parts[0]) || Number.isNaN(parts[1])) continue;
      const [lat, lon] = parts as [number, number];
      map[c.Nom] = [lat, lon];
    }
    return map;
  }


  /**
   * Normalizes a name by removing accents, apostrophes, and converting to lowercase.
   * @param n The name to normalize.
   * @returns The normalized name.
   */
  private normalizeNom(n: string | null | undefined): string {
    if (!n) return '';
    return n
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[’']/g, '')
      .toLowerCase()
      .trim();
  }

  getPrixBillet(depart: string, arrivee: string, classeNom: string): number | null {
    const dep = this.normalizeNom(depart);
    const arr = this.normalizeNom(arrivee);

    const ville1 = this.communes.find(v => this.normalizeNom(v.Nom) === dep);
    const ville2 = this.communes.find(v => this.normalizeNom(v.Nom) === arr);
    const classe = this.classes.find(c => this.normalizeNom(c.nom) === this.normalizeNom(classeNom));

    if (!ville1 || !ville2 || !classe) return null;

    const [lat1, lon1] = ville1.Coordonnees.split(',').map(Number);
    const [lat2, lon2] = ville2.Coordonnees.split(',').map(Number);
    const distance = this.getDistanceKm(lat1, lon1, lat2, lon2);
    return Math.round(distance * classe.prix_km_cfp);
  }



  ngOnInit(): void {
    this.dataService.getLignes().subscribe(data => this.lignes = data);
    this.dataService.getCommunes().subscribe(data => this.communes = data);
    this.dataService.getClasses().subscribe(data => this.classes = data);
  }

  onLigneChange(): void {
    const selectedLigne = this.lignes.find(l => l.id === this.form.controls.ligne.value);
    this.villes = selectedLigne?.villes.map(v => v.nom) || [];
    // On suppose que toutes les villes de la ligne ont le même nombre d’horaires
    this.horaires = selectedLigne?.villes[0]?.horaires ?? [];
    this.form.patchValue({ depart: null, arrivee: null, horaire: null });
  }

  swapCities(): void {
    const d = this.form.controls.depart.value;
    const a = this.form.controls.arrivee.value;
    if (d && a) this.form.patchValue({ depart: a, arrivee: d });
  }

  // ---------- Getters  ----------
  get departVal(): string | null { return this.form.controls.depart.value; }
  get arriveeVal(): string | null { return this.form.controls.arrivee.value; }
  get classeVal(): string | null { return this.form.controls.classe.value; }

  get canQuote(): boolean {
    return !!(this.form.controls.ligne.value && this.departVal && this.arriveeVal && this.classeVal);
  }

  // ---------- Calculs ----------
  private getDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos(lat1 * Math.PI / 180) *
      Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  get prix(): number | null {
    if (!this.canQuote) return null;
    return this.getPrixBillet(this.departVal!, this.arriveeVal!, this.classeVal!);
  }

  get segmentTimeline(): { nom: string; heure: string }[] {
    const ligne = this.lignes.find(l => l.id === this.form.value.ligne);
    const dep = this.form.value.depart;
    const arr = this.form.value.arrivee;
    const h = this.form.value.horaire;

    if (!ligne || !dep || !arr || !h) return [];

    const idxHoraire = this.horaires.indexOf(h);
    if (idxHoraire < 0) return [];

    const noms = ligne.villes.map(v => v.nom);
    const i1 = noms.indexOf(dep);
    const i2 = noms.indexOf(arr);
    if (i1 < 0 || i2 < 0) return [];

    // sens du trajet
    const [start, end, step] = i1 <= i2 ? [i1, i2, 1] : [i1, i2, -1];

    const slice: { nom: string; heure: string }[] = [];
    for (let i = start; step > 0 ? i <= end : i >= end; i += step) {
      const ville = ligne.villes[i];
      // protège si une ville n’a pas le même nombre d’horaires
      const heure = ville.horaires?.[idxHoraire] ?? '';
      slice.push({ nom: ville.nom, heure });
    }
    return slice;
  }

}
