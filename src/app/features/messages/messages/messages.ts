import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Messages } from '../../../shared/services/messages';

@Component({
  selector: 'app-messages',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './messages.html',
})
export class MessagesComponent {

  private messagesStore = inject(Messages);

  // 🔹 signalok direktben
  messages = this.messagesStore.messages;
  loading = this.messagesStore.loading;
  error = this.messagesStore.error;
  count = this.messagesStore.count;

  text = '';

  async add() {
    if (!this.text.trim()) return;
    await this.messagesStore.add(this.text);
    this.text = '';
  }
}
