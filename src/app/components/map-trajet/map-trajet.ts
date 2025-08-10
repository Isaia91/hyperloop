import { Component, Input, OnChanges, SimpleChanges, AfterViewInit, ViewChild, ElementRef, OnDestroy } from '@angular/core';
import * as L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Patch + chemins CONSISTANTS (une seule fois ici)
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'assets/images/leaflet/marker-icon-2x.png',
  iconUrl: 'assets/images/leaflet/marker-icon.png',
  shadowUrl: 'assets/images/leaflet/marker-shadow.png',
});

@Component({
  selector: 'app-map-trajet',
  standalone: true,
  templateUrl: './map-trajet.html',
  styleUrls: ['./map-trajet.css']
})
export class MapTrajetComponent implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('mapEl', { static: true }) mapEl!: ElementRef<HTMLDivElement>;

  @Input() depart!: string | null;
  @Input() arrivee!: string | null;
  @Input() coordsVilles!: Record<string, [number, number]>;
  @Input() autoFit = true;

  private map?: L.Map;
  private markers: L.Marker[] = [];
  private line?: L.Polyline;

  ngAfterViewInit(): void {
    this.map = L.map(this.mapEl.nativeElement, {
      center: L.latLng(-21.5, 165.5),
      zoom: 7
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(this.map);

    this.render();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.map) return;
    if (changes['depart'] || changes['arrivee'] || changes['coordsVilles']) {
      this.render();
    }
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  private render(): void {
    if (!this.map) return;

    // reset
    this.markers.forEach(m => m.remove());
    this.markers = [];
    this.line?.remove();
    this.line = undefined;

    if (!this.depart || !this.arrivee) return;

    const dep = this.coordsVilles?.[this.depart];
    const arr = this.coordsVilles?.[this.arrivee];
    if (!dep || !arr) return;

    // markers
    const depMarker = L.marker(dep, { title: `Départ: ${this.depart}` })
      .bindPopup(`<b>Départ</b><br>${this.depart}`)
      .addTo(this.map);
    const arrMarker = L.marker(arr, { title: `Arrivée: ${this.arrivee}` })
      .bindPopup(`<b>Arrivée</b><br>${this.arrivee}`)
      .addTo(this.map);
    this.markers.push(depMarker, arrMarker);

    // line
    this.line = L.polyline([dep, arr], { weight: 4 }).addTo(this.map);

    if (this.autoFit) {
      const group = L.featureGroup([...this.markers, this.line]);
      this.map.fitBounds(group.getBounds(), { padding: [40, 40] });
    }
  }
}
