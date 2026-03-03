import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { TextAreaComponent } from './text-area/text-area.component';



@NgModule({
  declarations: [
    TextAreaComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    NgbDropdownModule,
  ],
  exports: [
    TextAreaComponent
  ]
})
export class TextAreaLibModule { }
