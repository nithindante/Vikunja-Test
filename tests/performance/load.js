// k6 load test for login, task create/complete and search. Run with `npm run test:perf`.
import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3456';
const PASSWORD = 'Vikunja-QA-2026!';
const SEARCH_TASKS = 50;

// Virtual users per scenario
const PROFILES = {
  smoke: { login: 1, tasks: 1, search: 1, duration: '1m' },
  load: { login: 2, tasks: 4, search: 4, duration: '5m' },
};
const profile = PROFILES[__ENV.PROFILE || 'smoke'];

const scenario = (exec) => ({ executor: 'constant-vus', exec, vus: profile[exec], duration: profile.duration });

export const options = {
  scenarios: { login: scenario('login'), tasks: scenario('tasks'), search: scenario('search') },
  // Assumed targets: there are no stated performance requirements
  thresholds: {
    'http_req_duration{name:login}': ['p(95)<1000'],
    'http_req_duration{name:create}': ['p(95)<500'],
    'http_req_duration{name:complete}': ['p(95)<500'],
    'http_req_duration{name:search}': ['p(95)<500'],
    'http_req_failed{name:login}': ['rate<0.01'],
    'http_req_failed{name:create}': ['rate<0.01'],
    'http_req_failed{name:complete}': ['rate<0.01'],
    'http_req_failed{name:search}': ['rate<0.01'],
    checks: ['rate>0.99'],
  },
};

function send(method, path, body, token, name) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  return http.request(method, `${BASE_URL}/api/v1${path}`, body && JSON.stringify(body), {
    headers,
    tags: { name },
  });
}

function must(response) {
  if (response.status >= 300) throw new Error(`Setup failed: ${response.status} ${response.body}`);
  return response.json();
}

// One at a time: simultaneous registrations fail on this setup (DEF-005)
function createUser(prefix, taskCount) {
  const username = `${prefix}-${Date.now()}`;
  must(send('POST', '/register', { username, email: `${username}@example.test`, password: PASSWORD }, null, 'setup'));
  const { token } = must(send('POST', '/login', { username, password: PASSWORD }, null, 'setup'));
  const project = must(send('PUT', '/projects', { title: username }, token, 'setup'));
  for (let i = 0; i < taskCount; i++) {
    must(send('PUT', `/projects/${project.id}/tasks`, { title: `report ${i}` }, token, 'setup'));
  }
  return { username, token, projectId: project.id };
}

// Task writers and searchers are separate users, so the searched data does not grow during the run
export function setup() {
  const users = (prefix, count, taskCount) =>
    Array.from({ length: count }, (_, i) => createUser(`${prefix}${i}`, taskCount));
  return {
    login: users('perf-login', profile.login, 0),
    tasks: users('perf-tasks', profile.tasks, 0),
    search: users('perf-search', profile.search, SEARCH_TASKS),
  };
}

const pick = (users) => users[__VU % users.length];

export function login(data) {
  const { username } = pick(data.login);
  const response = send('POST', '/login', { username, password: PASSWORD }, null, 'login');
  check(response, { 'login returns a token': (r) => r.status === 200 && !!r.json('token') });
  sleep(1);
}

export function tasks(data) {
  const { token, projectId } = pick(data.tasks);
  const title = `load task ${__VU}-${__ITER}`;
  const created = send('PUT', `/projects/${projectId}/tasks`, { title }, token, 'create');
  if (check(created, { 'task is created': (r) => r.status === 201 })) {
    const completed = send('POST', `/tasks/${created.json('id')}`, { title, done: true }, token, 'complete');
    check(completed, { 'task is completed': (r) => r.status === 200 && r.json('done') === true });
  }
  sleep(1);
}

export function search(data) {
  const { token } = pick(data.search);
  const response = send('GET', '/tasks?s=report', null, token, 'search');
  check(response, { 'search finds tasks': (r) => r.status === 200 && r.json().length > 0 });
  sleep(1);
}
