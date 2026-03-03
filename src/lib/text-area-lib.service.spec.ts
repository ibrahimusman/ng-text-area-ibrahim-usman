import { TestBed } from '@angular/core/testing';

import { TextAreaLibService } from './text-area-lib.service';

describe('TextAreaLibService', () => {
  let service: TextAreaLibService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TextAreaLibService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
