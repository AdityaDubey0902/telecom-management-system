import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

interface ChatMessage {
  sender: 'user' | 'bot';
  text: string;
  timestamp: Date;
}

@Component({
  selector: 'app-support',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-container">
      <h2 class="page-title">Customer Support & FAQ</h2>
      <p class="page-subtitle">Submit support tickets, track issues, or chat with our automated support agent.</p>

      <div class="support-layout grid-2">
        <!-- Ticketing Panel -->
        <div class="card ticket-card">
          <h3>🎫 Raise a Support Ticket</h3>
          
          <div *ngIf="ticketSuccessMessage" class="success-banner">
            <span>✅</span> {{ ticketSuccessMessage }}
          </div>

          <form (ngSubmit)="submitTicket()" class="ticket-form">
            <div class="form-group">
              <label class="form-label">Subject</label>
              <input type="text" [(ngModel)]="subject" name="subject" class="form-control" placeholder="Short description of the issue" required>
            </div>
            
            <div class="form-group">
              <label class="form-label">Category</label>
              <select [(ngModel)]="category" name="category" class="form-control" required>
                <option value="BILLING">Billing & Invoice Issue</option>
                <option value="PLAN">Plan / Activation Issue</option>
                <option value="NETWORK">Network / Connectivity</option>
                <option value="TECHNICAL">Technical Error</option>
                <option value="OTHER">Other Query</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Detailed Description</label>
              <textarea [(ngModel)]="description" name="description" class="form-control text-area" rows="4" placeholder="Explain the problem in detail..." required></textarea>
            </div>

            <button type="submit" [disabled]="submittingTicket" class="btn btn-primary ticket-submit-btn">
              {{ submittingTicket ? 'Submitting ticket...' : 'Submit Support Ticket' }}
            </button>
          </form>

          <!-- Historical Tickets List -->
          <div class="tickets-history">
            <h4>Your Ticket History</h4>
            <div *ngIf="loadingTickets" class="loading-inline">Loading tickets...</div>
            <div *ngIf="!loadingTickets && tickets.length === 0" class="empty-tickets">No tickets raised yet.</div>
            
            <div class="tickets-list" *ngIf="!loadingTickets && tickets.length > 0">
              <div class="ticket-item" *ngFor="let t of tickets">
                <div class="t-main">
                  <span class="t-subj"><strong>{{ t.subject }}</strong></span>
                  <span class="t-cat">{{ t.category }}</span>
                </div>
                <div class="t-meta">
                  <span class="t-date">{{ t.createdAt | date:'shortDate' }}</span>
                  <span class="badge" [ngClass]="{
                    'badge-success': t.status === 'RESOLVED' || t.status === 'CLOSED',
                    'badge-warning': t.status === 'IN_PROGRESS',
                    'badge-error': t.status === 'OPEN'
                  }">{{ t.status }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Chatbot Panel -->
        <div class="card chatbot-card">
          <div class="chatbot-header">
            <span class="bot-avatar">🤖</span>
            <div>
              <h3>FAQ Chatbot</h3>
              <span class="bot-status">● Online FAQ Agent</span>
            </div>
          </div>

          <div class="chat-messages" #chatContainer>
            <div 
              class="message-wrapper" 
              *ngFor="let msg of chatMessages" 
              [ngClass]="msg.sender">
              <div class="message-bubble">
                <p class="msg-text">{{ msg.text }}</p>
                <span class="msg-time">{{ msg.timestamp | date:'shortTime' }}</span>
              </div>
            </div>
            
            <!-- Bot Typing Indicator -->
            <div class="message-wrapper bot" *ngIf="botTyping">
              <div class="message-bubble typing-bubble">
                <div class="typing-indicator">
                  <span></span><span></span><span></span>
                </div>
              </div>
            </div>
          </div>

          <div class="chat-input-area">
            <input 
              type="text" 
              [(ngModel)]="userMessage" 
              (keyup.enter)="sendMessage()" 
              class="form-control chat-input" 
              placeholder="Ask about bills, payments, plans..."
              [disabled]="botTyping">
            <button (click)="sendMessage()" [disabled]="botTyping || !userMessage.trim()" class="btn btn-primary send-btn">
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .support-layout {
      margin-top: 1.5rem;
    }
    
    .ticket-card h3, .chatbot-card h3 {
      font-family: var(--font-heading);
      font-size: 1.15rem;
      margin-bottom: 1.5rem;
    }
    
    .text-area {
      resize: none;
      font-family: var(--font-body);
    }
    .ticket-submit-btn {
      width: 100%;
    }
    
    .success-banner {
      background-color: rgba(16, 185, 129, 0.1);
      border: 1px solid rgba(16, 185, 129, 0.2);
      color: var(--color-success);
      padding: 0.75rem 1rem;
      border-radius: var(--radius-md);
      font-size: 0.88rem;
      margin-bottom: 1.5rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    
    /* Ticket History */
    .tickets-history {
      margin-top: 2.5rem;
      border-top: 1px solid var(--border-color);
      padding-top: 1.5rem;
    }
    .tickets-history h4 {
      font-family: var(--font-heading);
      font-size: 0.95rem;
      color: var(--text-secondary);
      margin-bottom: 1rem;
    }
    .loading-inline, .empty-tickets {
      font-size: 0.85rem;
      color: var(--text-muted);
      text-align: center;
      padding: 1rem;
    }
    .tickets-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      max-height: 200px;
      overflow-y: auto;
      padding-right: 0.25rem;
    }
    .ticket-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem;
      background-color: rgba(255,255,255,0.01);
      border-radius: var(--radius-md);
      border: 1px solid var(--border-color);
      font-size: 0.88rem;
    }
    .t-main {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }
    .t-subj {
      color: var(--text-primary);
    }
    .t-cat {
      font-size: 0.75rem;
      color: var(--text-muted);
    }
    .t-meta {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 0.25rem;
    }
    .t-date {
      font-size: 0.75rem;
      color: var(--text-muted);
    }
    
    /* Chatbot styles */
    .chatbot-card {
      display: flex;
      flex-direction: column;
      height: 600px;
      padding: 0;
      overflow: hidden;
    }
    .chatbot-header {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 1.25rem 1.5rem;
      border-bottom: 1px solid var(--border-color);
      background-color: rgba(255,255,255,0.01);
    }
    .bot-avatar {
      font-size: 1.75rem;
    }
    .bot-status {
      font-size: 0.75rem;
      color: var(--color-success);
      font-weight: 600;
    }
    
    .chat-messages {
      flex-grow: 1;
      padding: 1.5rem;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    
    .message-wrapper {
      display: flex;
      width: 100%;
    }
    .message-wrapper.user {
      justify-content: flex-end;
    }
    .message-wrapper.bot {
      justify-content: flex-start;
    }
    
    .message-bubble {
      max-width: 80%;
      padding: 0.75rem 1rem;
      border-radius: var(--radius-md);
      font-size: 0.88rem;
      line-height: 1.4;
      position: relative;
    }
    .message-wrapper.user .message-bubble {
      background-color: var(--color-primary);
      color: #0b0f19;
      font-weight: 500;
      border-bottom-right-radius: 2px;
    }
    .message-wrapper.bot .message-bubble {
      background-color: rgba(255, 255, 255, 0.04);
      color: var(--text-primary);
      border: 1px solid var(--border-color);
      border-bottom-left-radius: 2px;
    }
    
    .msg-time {
      display: block;
      font-size: 0.7rem;
      color: rgba(0, 0, 0, 0.4);
      text-align: right;
      margin-top: 0.25rem;
    }
    .message-wrapper.bot .msg-time {
      color: var(--text-muted);
    }
    
    .chat-input-area {
      display: flex;
      gap: 0.75rem;
      padding: 1.25rem 1.5rem;
      border-top: 1px solid var(--border-color);
      background-color: rgba(255,255,255,0.01);
    }
    .chat-input {
      flex-grow: 1;
    }
    .send-btn {
      min-width: 80px;
    }
    
    /* Typing Indicator animation */
    .typing-bubble {
      padding: 0.75rem 1.25rem;
    }
    .typing-indicator {
      display: flex;
      align-items: center;
      gap: 0.35rem;
      height: 12px;
    }
    .typing-indicator span {
      width: 6px;
      height: 6px;
      background-color: var(--text-secondary);
      border-radius: 50%;
      animation: bounce 1.3s infinite ease-in-out;
    }
    .typing-indicator span:nth-child(2) { animation-delay: 0.15s; }
    .typing-indicator span:nth-child(3) { animation-delay: 0.3s; }
    
    @keyframes bounce {
      0%, 60%, 100% { transform: translateY(0); }
      30% { transform: translateY(-5px); }
    }
  `]
})
export class SupportComponent implements OnInit {
  // Ticket fields
  subject = '';
  category = 'BILLING';
  description = '';
  submittingTicket = false;
  ticketSuccessMessage = '';
  
  tickets: any[] = [];
  loadingTickets = true;

  // Chatbot fields
  userMessage = '';
  botTyping = false;
  chatMessages: ChatMessage[] = [
    {
      sender: 'bot',
      text: 'Hello! I am your Aura Telecom FAQ Chatbot. You can ask me questions about payments, data usage, plan upgrades, or invoices. How can I help you today?',
      timestamp: new Date()
    }
  ];

  private apiService = inject(ApiService);

  ngOnInit(): void {
    this.loadTickets();
  }

  loadTickets(): void {
    const userId = this.apiService.getUserId();
    if (userId) {
      this.apiService.getUserTickets(userId).subscribe({
        next: (res) => {
          this.tickets = res || [];
          this.loadingTickets = false;
        },
        error: () => {
          this.loadingTickets = false;
        }
      });
    }
  }

  submitTicket(): void {
    const userId = this.apiService.getUserId();
    if (!userId) return;

    this.submittingTicket = true;
    this.ticketSuccessMessage = '';

    const payload = {
      subject: this.subject,
      category: this.category,
      description: this.description
    };

    this.apiService.createTicket(userId, payload).subscribe({
      next: (res) => {
        this.submittingTicket = false;
        this.ticketSuccessMessage = 'Support ticket raised successfully!';
        this.subject = '';
        this.description = '';
        this.loadTickets(); // Refresh list
      },
      error: () => {
        this.submittingTicket = false;
        alert('Failed to submit ticket. Please try again.');
      }
    });
  }

  sendMessage(): void {
    if (!this.userMessage.trim()) return;

    const query = this.userMessage.trim();
    this.userMessage = '';

    // Append user query
    this.chatMessages.push({
      sender: 'user',
      text: query,
      timestamp: new Date()
    });

    // Bot Typing state
    this.botTyping = true;

    // Simulate network delay for natural feel
    setTimeout(() => {
      this.apiService.askChatbot(query).subscribe({
        next: (res) => {
          this.botTyping = false;
          this.chatMessages.push({
            sender: 'bot',
            text: res.response,
            timestamp: new Date()
          });
        },
        error: () => {
          this.botTyping = false;
          this.chatMessages.push({
            sender: 'bot',
            text: 'I apologize, but I am currently experiencing connection difficulties. Please try again in a few moments.',
            timestamp: new Date()
          });
        }
      });
    }, 800);
  }
}
