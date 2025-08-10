import { Component, OnInit } from '@angular/core';
import { Ligne } from '../../models/ligne.model';
import { DataService } from '../../services/data.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-ligne-list',
  templateUrl: './ligne-list.html',
  styleUrls: ['./ligne-list.css'],
  imports: [CommonModule],
})
export class LigneListComponent implements OnInit {
  lignes: Ligne[] = [];
  selectedTab: number = 0;

  constructor(private dataService: DataService) {}

  ngOnInit(): void {
    this.dataService.getLignes().subscribe({
      next: (res) => this.lignes = res,
      error: (err) => console.error('Erreur chargement lignes:', err)
    });
  }
}
