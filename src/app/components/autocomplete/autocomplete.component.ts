import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Person } from '../../models/task.model';

@Component({
  selector: 'app-autocomplete',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="autocomplete-container">
      <input
        type="text"
        [(ngModel)]="searchText"
        (input)="onSearch()"
        (focus)="showDropdown = true"
        [placeholder]="placeholder"
        class="autocomplete-input"
        [class.error]="hasError"
      />
      <div class="autocomplete-dropdown" *ngIf="showDropdown && filteredItems.length > 0">
        <div
          *ngFor="let item of filteredItems"
          class="autocomplete-item"
          (click)="selectItem(item)"
        >
          <div class="item-name">{{ item.name }}</div>
          <div class="item-email">{{ item.email }}</div>
        </div>
      </div>
      <div class="autocomplete-clear" *ngIf="selectedPerson" (click)="clear()">
        ×
      </div>
    </div>
  `,
  styles: [`
    .autocomplete-container {
      position: relative;
    }

    .autocomplete-input {
      width: 100%;
      padding: 12px 40px 12px 16px;
      border: 2px solid var(--border-color);
      border-radius: 8px;
      font-size: 15px;
      font-family: inherit;
      background: white;
      transition: border-color 0.2s;
    }

    .autocomplete-input.error {
      border-color: var(--danger-color);
    }

    .autocomplete-input:focus {
      outline: none;
      border-color: var(--primary-color);
      box-shadow: 0 0 0 3px rgba(74, 144, 226, 0.1);
    }

    .autocomplete-dropdown {
      position: absolute;
      top: 100%;
      left: 0;
      right: 0;
      background: white;
      border: 2px solid var(--border-color);
      border-top: none;
      border-radius: 0 0 8px 8px;
      max-height: 200px;
      overflow-y: auto;
      z-index: 100;
      box-shadow: var(--shadow-md);
    }

    .autocomplete-item {
      padding: 12px 16px;
      cursor: pointer;
      transition: background 0.2s;
      border-bottom: 1px solid var(--border-light);
    }

    .autocomplete-item:last-child {
      border-bottom: none;
    }

    .autocomplete-item:hover {
      background: var(--bg-secondary);
    }

    .item-name {
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 2px;
    }

    .item-email {
      font-size: 13px;
      color: var(--text-secondary);
    }

    .autocomplete-clear {
      position: absolute;
      right: 12px;
      top: 50%;
      transform: translateY(-50%);
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      font-size: 20px;
      color: var(--text-secondary);
      border-radius: 50%;
      transition: all 0.2s;
    }

    .autocomplete-clear:hover {
      background: var(--bg-secondary);
      color: var(--text-primary);
    }
  `]
})
export class AutocompleteComponent implements OnInit {
  @Input() items: Person[] = [];
  @Input() selectedId: string = '';
  @Input() placeholder: string = 'Rechercher...';
  @Input() hasError: boolean = false;
  @Output() itemSelected = new EventEmitter<Person>();

  searchText: string = '';
  filteredItems: Person[] = [];
  showDropdown: boolean = false;
  selectedPerson: Person | null = null;

  ngOnInit(): void {
    if (this.selectedId) {
      const person = this.items.find(p => p.id === this.selectedId);
      if (person) {
        this.selectedPerson = person;
        this.searchText = person.name;
      }
    }
  }

  ngOnChanges(): void {
    if (this.selectedId && this.items.length > 0) {
      const person = this.items.find(p => p.id === this.selectedId);
      if (person && person.id !== this.selectedPerson?.id) {
        this.selectedPerson = person;
        this.searchText = person.name;
      }
    }
  }

  onSearch(): void {
    const search = this.searchText.toLowerCase();
    this.filteredItems = this.items.filter(item =>
      item.name.toLowerCase().includes(search) ||
      item.email.toLowerCase().includes(search)
    );
  }

  selectItem(item: Person): void {
    this.selectedPerson = item;
    this.searchText = item.name;
    this.showDropdown = false;
    this.itemSelected.emit(item);
  }

  clear(): void {
    this.selectedPerson = null;
    this.searchText = '';
    this.filteredItems = [];
  }
}
