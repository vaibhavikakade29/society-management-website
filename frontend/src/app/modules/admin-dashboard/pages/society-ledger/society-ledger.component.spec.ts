import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SocietyLedgerComponent } from './society-ledger.component';

describe('SocietyLedgerComponent', () => {
  let component: SocietyLedgerComponent;
  let fixture: ComponentFixture<SocietyLedgerComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SocietyLedgerComponent]
    });
    fixture = TestBed.createComponent(SocietyLedgerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
