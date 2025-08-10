import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MapTrajet } from './map-trajet';

describe('MapTrajet', () => {
  let component: MapTrajet;
  let fixture: ComponentFixture<MapTrajet>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MapTrajet]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MapTrajet);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
