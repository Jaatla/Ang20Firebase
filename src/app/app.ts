import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MessagesComponent } from "./features/messages/messages/messages";
import { registerLocaleData } from '@angular/common';
import localeHu from '@angular/common/locales/hu';
registerLocaleData(localeHu);

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, MessagesComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('firereal');
}
