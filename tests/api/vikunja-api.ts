import { expect, type APIRequestContext } from '@playwright/test';
import { newUser, unique, type User } from '../utils/data';

export type Account = User & { token: string };
export type Project = { id: number; title: string; views: { id: number; view_kind: string }[] };
export type Task = { id: number; title: string; done: boolean };

/** Client for the parts of the Vikunja API that the tests need. */
export class VikunjaApi {
  constructor(private readonly request: APIRequestContext) {}

  register(user: User) {
    return this.request.post('/api/v1/register', {
      data: { username: user.username, email: user.email, password: user.password },
    });
  }

  login(username: string, password: string) {
    return this.request.post('/api/v1/login', { data: { username, password } });
  }

  searchTasks(token: string, text: string) {
    return this.request.get('/api/v1/tasks', { headers: auth(token), params: { s: text } });
  }

  async createAccount(prefix?: string): Promise<Account> {
    const user = newUser(prefix);
    expect((await this.register(user)).ok(), 'register test user').toBeTruthy();
    const response = await this.login(user.username, user.password);
    expect(response.ok(), 'log in test user').toBeTruthy();
    return { ...user, token: (await response.json()).token };
  }

  async createProject(token: string, title = unique('project')): Promise<Project> {
    const response = await this.request.put('/api/v1/projects', { headers: auth(token), data: { title } });
    expect(response.ok(), 'create project').toBeTruthy();
    return response.json();
  }

  async deleteProject(token: string, id: number) {
    const response = await this.request.delete(`/api/v1/projects/${id}`, { headers: auth(token) });
    expect(response.ok(), 'delete project').toBeTruthy();
  }

  async createTask(token: string, projectId: number, title: string, done = false): Promise<Task> {
    const response = await this.request.put(`/api/v1/projects/${projectId}/tasks`, {
      headers: auth(token),
      data: { title, done },
    });
    expect(response.ok(), 'create task').toBeTruthy();
    return response.json();
  }

  getTask(token: string, id: number) {
    return this.request.get(`/api/v1/tasks/${id}`, { headers: auth(token) });
  }

  /** Without a token this is an anonymous request. */
  getProject(id: number, token?: string) {
    return this.request.get(`/api/v1/projects/${id}`, { headers: token ? auth(token) : {} });
  }

  async listTasks(token: string, projectId: number): Promise<Task[]> {
    const response = await this.request.get(`/api/v1/projects/${projectId}/tasks`, { headers: auth(token) });
    expect(response.ok(), 'list tasks').toBeTruthy();
    return (await response.json()) ?? [];
  }
}

const auth = (token: string) => ({ Authorization: `Bearer ${token}` });
