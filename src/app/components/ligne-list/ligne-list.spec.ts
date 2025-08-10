import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LigneList } from './ligne-list';

describe('LigneList', () => {
  let component: LigneList;
  let fixture: ComponentFixture<LigneList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LigneList]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LigneList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
