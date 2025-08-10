import { Component, OnInit } from '@angular/core';
import { DataService } from '../../services/data.service';
import { Classe } from '../../models/classe.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-classe-list',
  templateUrl: './classe-list.html',
  styleUrls: ['./classe-list.css'],
  imports: [CommonModule]
})
export class ClasseListComponent implements OnInit {
  classes: Classe[] = [];

  constructor(private dataService: DataService) {}

  ngOnInit(): void {
    this.dataService.getClasses().subscribe(data => {
      this.classes = data;
    });
  }
}
