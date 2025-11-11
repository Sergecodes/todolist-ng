import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, combineLatest } from 'rxjs';
import { tap, map } from 'rxjs/operators';
import { Todo, Person } from '../models/task.model';
import { API_URL } from '../constants/app.constants';

export interface TodoWithPerson extends Omit<Todo, 'person'> {
  personId: string;
}

@Injectable({
  providedIn: 'root'
})
export class TodoService {
  private todosSubject = new BehaviorSubject<Todo[]>([]);
  public todos$ = this.todosSubject.asObservable();

  constructor(private http: HttpClient) {}

  loadTodos(persons: Person[]): void {
    this.http.get<TodoWithPerson[]>(`${API_URL}/todos`).subscribe({
      next: (todosData) => {
        const todos = todosData.map(todo => this.mapTodoWithPerson(todo, persons));
        this.todosSubject.next(todos);
      },
      error: (error) => console.error('Error loading todos:', error)
    });
  }

  getTodos(persons: Person[]): Observable<Todo[]> {
    return this.http.get<TodoWithPerson[]>(`${API_URL}/todos`).pipe(
      map(todosData => todosData.map(todo => this.mapTodoWithPerson(todo, persons))),
      tap(todos => this.todosSubject.next(todos))
    );
  }

  getTodo(id: string, persons: Person[]): Observable<Todo> {
    return this.http.get<TodoWithPerson>(`${API_URL}/todos/${id}`).pipe(
      map(todo => this.mapTodoWithPerson(todo, persons))
    );
  }

  addTodo(todo: Omit<TodoWithPerson, 'id'>): Observable<TodoWithPerson> {
    return this.http.post<TodoWithPerson>(`${API_URL}/todos`, todo);
  }

  updateTodo(id: string, todo: Partial<TodoWithPerson>): Observable<TodoWithPerson> {
    return this.http.patch<TodoWithPerson>(`${API_URL}/todos/${id}`, todo);
  }

  deleteTodo(id: string): Observable<void> {
    return this.http.delete<void>(`${API_URL}/todos/${id}`);
  }

  private mapTodoWithPerson(todoData: TodoWithPerson, persons: Person[]): Todo {
    const person = persons.find(p => p.id === todoData.personId) || {
      id: todoData.personId,
      name: 'Unknown',
      email: '',
      phone: ''
    };

    return {
      id: todoData.id,
      titre: todoData.titre,
      person: person,
      startDate: new Date(todoData.startDate),
      endDate: new Date(todoData.endDate),
      priority: todoData.priority,
      labels: todoData.labels,
      description: todoData.description,
      completed: todoData.completed || false
    };
  }
}
