import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { Subject, takeUntil } from 'rxjs';
import { TranslocoModule, TranslocoService } from '@ngneat/transloco';
import { TodoService, TodoWithPerson } from './services/todo.service';
import { PersonService } from './services/person.service';
import { ExportService } from './services/export.service';
import { Todo, Person, TodoPriority, TodoLabel, ValidationErrors } from './models/task.model';
import { Validators } from './utils/validators';
import { ModalComponent } from './components/modal/modal.component';
import { AutocompleteComponent } from './components/autocomplete/autocomplete.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule, ModalComponent, AutocompleteComponent, TranslocoModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit, OnDestroy {
  todos: Todo[] = [];
  filteredTodos: Todo[] = [];
  persons: Person[] = [];
  filteredPersons: Person[] = [];
  
  currentView: 'todos' | 'persons' = 'todos';
  currentLang = 'fr';
  
  showTodoModal = false;
  selectedTodo: Todo | null = null;
  editingTodo = false;
  
  showPersonModal = false;
  selectedPerson: Person | null = null;
  editingPerson = false;
  
  todoForm: TodoWithPerson & { completed?: boolean } = this.getEmptyTodoForm();
  personForm: Omit<Person, 'id'> = this.getEmptyPersonForm();
  
  todoErrors: ValidationErrors = {};
  personErrors: ValidationErrors = {};
  
  // Filters
  todoSearchText = '';
  todoFilterPriority: TodoPriority | '' = '';
  todoFilterLabel: TodoLabel | '' = '';
  todoFilterPerson = '';
  todoFilterStatus: 'all' | 'completed' | 'pending' = 'all';
  
  personSearchText = '';
  
  TodoPriority = TodoPriority;
  TodoLabel = TodoLabel;
  priorities = Object.values(TodoPriority);
  labels = Object.values(TodoLabel);
  
  private destroy$ = new Subject<void>();

  constructor(
    private todoService: TodoService,
    private personService: PersonService,
    private exportService: ExportService,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    this.personService.persons$
      .pipe(takeUntil(this.destroy$))
      .subscribe(persons => {
        this.persons = persons;
        this.applyPersonFilters();
        if (persons.length > 0) {
          this.todoService.loadTodos(persons);
        }
      });

    this.todoService.todos$
      .pipe(takeUntil(this.destroy$))
      .subscribe(todos => {
        this.todos = todos;
        this.applyTodoFilters();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  switchView(view: 'todos' | 'persons'): void {
    this.currentView = view;
  }

  switchLanguage(lang: string): void {
    this.currentLang = lang;
    this.translocoService.setActiveLang(lang);
  }

  // Todo Filters
  applyTodoFilters(): void {
    this.filteredTodos = this.todos.filter(todo => {
      const matchesSearch = !this.todoSearchText || 
        todo.titre.toLowerCase().includes(this.todoSearchText.toLowerCase()) ||
        todo.description.toLowerCase().includes(this.todoSearchText.toLowerCase());
      
      const matchesPriority = !this.todoFilterPriority || todo.priority === this.todoFilterPriority;
      
      const matchesLabel = !this.todoFilterLabel || todo.labels.includes(this.todoFilterLabel);
      
      const matchesPerson = !this.todoFilterPerson || todo.person.name === this.todoFilterPerson;
      
      const matchesStatus = this.todoFilterStatus === 'all' ||
        (this.todoFilterStatus === 'completed' && todo.completed) ||
        (this.todoFilterStatus === 'pending' && !todo.completed);
      
      return matchesSearch && matchesPriority && matchesLabel && matchesPerson && matchesStatus;
    });
  }

  clearTodoFilters(): void {
    this.todoSearchText = '';
    this.todoFilterPriority = '';
    this.todoFilterLabel = '';
    this.todoFilterPerson = '';
    this.todoFilterStatus = 'all';
    this.applyTodoFilters();
  }

  // Person Filters
  applyPersonFilters(): void {
    this.filteredPersons = this.persons.filter(person => {
      const searchLower = this.personSearchText.toLowerCase();
      return !this.personSearchText ||
        person.name.toLowerCase().includes(searchLower) ||
        person.email.toLowerCase().includes(searchLower);
    });
  }

  clearPersonFilters(): void {
    this.personSearchText = '';
    this.applyPersonFilters();
  }

  // Todo Operations
  openTodoDetail(todo: Todo): void {
    this.selectedTodo = todo;
    this.showTodoModal = true;
    this.editingTodo = false;
  }

  openTodoForm(todo?: Todo): void {
    if (todo) {
      this.editingTodo = true;
      this.todoForm = {
        id: todo.id,
        titre: todo.titre,
        personId: todo.person.id,
        startDate: todo.startDate,
        endDate: todo.endDate,
        priority: todo.priority,
        labels: [...todo.labels],
        description: todo.description,
        completed: todo.completed
      };
    } else {
      this.editingTodo = false;
      this.todoForm = this.getEmptyTodoForm();
    }
    this.selectedTodo = null;
    this.showTodoModal = true;
    this.validateTodoForm();
  }

  onPersonSelected(person: Person): void {
    this.todoForm.personId = person.id;
    this.validateTodoForm();
  }

  onCompletedChange(): void {
    if (this.todoForm.completed && !this.todoForm.endDate) {
      this.todoForm.endDate = new Date();
    }
    this.validateTodoForm();
  }

  validateTodoForm(): void {
    this.todoErrors = Validators.validateTodoForm(this.todoForm, this.persons);
  }

  saveTodo(): void {
    this.validateTodoForm();
    if (Object.keys(this.todoErrors).length > 0) return;

    const todoData: any = {
      titre: this.todoForm.titre,
      personId: this.todoForm.personId,
      startDate: this.todoForm.startDate,
      endDate: this.todoForm.endDate,
      priority: this.todoForm.priority,
      labels: this.todoForm.labels,
      description: this.todoForm.description,
      completed: this.todoForm.completed || false
    };

    if (this.editingTodo && this.todoForm.id) {
      this.todoService.updateTodo(this.todoForm.id, todoData).subscribe({
        next: () => {
          this.todoService.loadTodos(this.persons);
          this.closeTodoModal();
        },
        error: (err) => console.error('Error:', err)
      });
    } else {
      this.todoService.addTodo(todoData).subscribe({
        next: () => {
          this.todoService.loadTodos(this.persons);
          this.closeTodoModal();
        },
        error: (err) => console.error('Error:', err)
      });
    }
  }

  deleteTodo(id: string): void {
    if (confirm('Supprimer cette tâche ?')) {
      this.todoService.deleteTodo(id).subscribe({
        next: () => {
          this.todoService.loadTodos(this.persons);
          this.closeTodoModal();
        },
        error: (err) => console.error('Error:', err)
      });
    }
  }

  closeTodoModal(): void {
    this.showTodoModal = false;
    this.selectedTodo = null;
    this.todoForm = this.getEmptyTodoForm();
    this.todoErrors = {};
  }

  toggleLabel(label: TodoLabel): void {
    const index = this.todoForm.labels.indexOf(label);
    if (index > -1) {
      this.todoForm.labels.splice(index, 1);
    } else {
      this.todoForm.labels.push(label);
    }
    this.validateTodoForm();
  }

  toggleTodoCompleted(todo: Todo): void {
    const updatedTodo: any = {
      ...todo,
      completed: !todo.completed,
      endDate: !todo.completed ? new Date() : todo.endDate
    };
    
    this.todoService.updateTodo(todo.id, updatedTodo).subscribe({
      next: () => this.todoService.loadTodos(this.persons),
      error: (err) => console.error('Error:', err)
    });
  }

  // Person Operations
  openPersonDetail(person: Person): void {
    this.selectedPerson = person;
    this.showPersonModal = true;
    this.editingPerson = false;
  }

  openPersonForm(person?: Person): void {
    if (person) {
      this.editingPerson = true;
      this.selectedPerson = person;
      this.personForm = {
        name: person.name,
        email: person.email,
        phone: person.phone
      };
    } else {
      this.editingPerson = false;
      this.selectedPerson = null;
      this.personForm = this.getEmptyPersonForm();
    }
    this.showPersonModal = true;
    this.validatePersonForm();
  }

  validatePersonForm(): void {
    const existingPersonId = this.editingPerson && this.selectedPerson ? this.selectedPerson.id : undefined;
    this.personErrors = Validators.validatePersonForm(this.personForm, this.persons, existingPersonId);
  }

  savePerson(): void {
    this.validatePersonForm();
    if (Object.keys(this.personErrors).length > 0) return;

    if (this.editingPerson && this.selectedPerson) {
      this.personService.updatePerson(this.selectedPerson.id, this.personForm).subscribe({
        next: () => {
          this.personService.loadPersons();
          this.closePersonModal();
        },
        error: (err) => console.error('Error:', err)
      });
    } else {
      this.personService.addPerson(this.personForm).subscribe({
        next: () => {
          this.personService.loadPersons();
          this.closePersonModal();
        },
        error: (err) => console.error('Error:', err)
      });
    }
  }

  deletePerson(id: string): void {
    if (confirm('Supprimer cette personne ?')) {
      this.personService.deletePerson(id).subscribe({
        next: () => {
          this.personService.loadPersons();
          this.closePersonModal();
        },
        error: (err) => console.error('Error:', err)
      });
    }
  }

  closePersonModal(): void {
    this.showPersonModal = false;
    this.selectedPerson = null;
    this.personForm = this.getEmptyPersonForm();
    this.personErrors = {};
  }

  // Export Functions
  exportTodosExcel(): void {
    this.exportService.exportTodosToExcel(this.filteredTodos, this.persons);
  }

  exportTodosPDF(): void {
    this.exportService.exportTodosToPDF(this.filteredTodos, this.persons);
  }

  exportPersonsExcel(): void {
    this.exportService.exportPersonsToExcel(this.filteredPersons);
  }

  exportPersonsPDF(): void {
    this.exportService.exportPersonsToPDF(this.filteredPersons);
  }

  // Helpers
  private getEmptyTodoForm(): TodoWithPerson & { completed?: boolean } {
    return {
      id: '',
      titre: '',
      personId: this.persons.length > 0 ? this.persons[0].id : '',
      startDate: new Date(),
      endDate: new Date(),
      priority: TodoPriority.Moyen,
      labels: [],
      description: '',
      completed: false
    };
  }

  private getEmptyPersonForm(): Omit<Person, 'id'> {
    return {
      name: '',
      email: '',
      phone: ''
    };
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('fr-FR');
  }

  getPriorityClass(priority: TodoPriority): string {
    return `priority-${priority.toLowerCase()}`;
  }

  hasErrors(errors: ValidationErrors): boolean {
    return Object.keys(errors).length > 0;
  }
}
