import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TextAreaLibComponent } from './text-area-lib.component';

describe('TextAreaLibComponent', () => {
  let component: TextAreaLibComponent;
  let fixture: ComponentFixture<TextAreaLibComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TextAreaLibComponent]
    });
    fixture = TestBed.createComponent(TextAreaLibComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
