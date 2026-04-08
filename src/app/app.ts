import { Component } from '@angular/core';
import { Student } from './student/student';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [Student],
  template: `<app-student></app-student>`
})
export class App {}
