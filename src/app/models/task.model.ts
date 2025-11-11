export interface Person {
  id: string;
  name: string;
  email: string;
  phone: string;
}

export interface Todo {
  id: string;
  titre: string;
  person: Person;
  startDate: Date;
  endDate: Date;
  priority: TodoPriority;
  labels: TodoLabel[];
  description: string;
  completed: boolean;
}

export enum TodoPriority {
  Facile = 'Facile',
  Moyen = 'Moyen',
  Difficile = 'Difficile'
}

export enum TodoLabel {
  HTML = 'HTML',
  CSS = 'CSS',
  NODE_JS = 'NODE JS',
  JQUERY = 'JQUERY'
}

export interface ValidationErrors {
  [key: string]: string;
}

