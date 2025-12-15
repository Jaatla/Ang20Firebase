import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AsyncPipe, DatePipe } from '@angular/common';
import { Messages } from '../../../shared/services/messages';

@Component({
  selector: 'app-messages',
  standalone: true,
  imports: [FormsModule, AsyncPipe, DatePipe],
  templateUrl: './messages.html',
})
export class MessagesComponent {
  private messagesService = inject(Messages);

  text = '';
  messages$ = this.messagesService.list();

  async add() {
    const t = this.text.trim();
    if (!t) return;
    await this.messagesService.add(t);
    this.text = '';
  }
}
