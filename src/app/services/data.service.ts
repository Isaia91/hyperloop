import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Commune } from '../models/commune.model';
import { Classe } from '../models/classe.model';
import { Ligne } from '../models/ligne.model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class DataService {
  private communesUrl = 'assets/data/communes.json';
  private classesUrl = 'assets/data/classes.json';
  private lignesUrl = 'assets/data/lignes.json';

  constructor(private http: HttpClient) {}

  getCommunes(): Observable<Commune[]> {
    return this.http.get<Commune[]>(this.communesUrl);
  }

  getClasses(): Observable<Classe[]> {
    return this.http.get<Classe[]>(this.classesUrl);
  }

  getLignes(): Observable<Ligne[]> {
    return this.http.get<Ligne[]>(this.lignesUrl);
  }
}
