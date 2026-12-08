import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminEmployeeRequestsComponent } from './admin-employee-requests.component';

describe('AdminEmployeeRequestsComponent', () => {
  let component: AdminEmployeeRequestsComponent;
  let fixture: ComponentFixture<AdminEmployeeRequestsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminEmployeeRequestsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminEmployeeRequestsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
