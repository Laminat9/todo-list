import { Layout, LayoutContent } from '@astryxdesign/core/Layout';
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden';
import { Check, ListChecks, Monitor, Plus, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { loadTasks, parseTasks, storageKey } from './tasks';
import type { Task } from './tasks';

const filters = [
  { id: 'all', label: 'Все', empty: 'Пока нет задач' },
  { id: 'active', label: 'В работе', empty: 'Нет задач в работе' },
  { id: 'completed', label: 'Готово', empty: 'Нет выполненных задач' },
] as const;

type Filter = (typeof filters)[number]['id'];

function matchesFilter(task: Task, filter: Filter) {
  if (filter === 'all') return true;
  return task.completed === (filter === 'completed');
}

export default function Page() {
  const [storage, setStorage] = useState(loadTasks);
  const [filter, setFilter] = useState<Filter>('all');
  const [announcement, setAnnouncement] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const { tasks, available } = storage;
  const completed = tasks.filter(task => task.completed).length;
  const visible = tasks.filter(task => matchesFilter(task, filter));
  const counts = { all: tasks.length, active: tasks.length - completed, completed };

  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.storageArea !== localStorage) return;
      if (event.key === storageKey || event.key === null) {
        setStorage({ tasks: parseTasks(event.newValue), available: true });
      }
    }

    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  function updateTasks(update: (current: Task[]) => Task[]) {
    const stored = available ? loadTasks() : storage;
    const next = update(stored.available ? stored.tasks : tasks);

    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setStorage({ tasks: next, available: true });
    } catch {
      setStorage({ tasks: next, available: false });
    }
  }

  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = inputRef.current!;
    const title = input.value.trim();

    if (!title) {
      input.setCustomValidity('Введите название задачи.');
      input.reportValidity();
      return;
    }

    const task = { id: crypto.randomUUID(), title, completed: false };
    updateTasks(current => [...current, task]);
    if (filter === 'completed') setFilter('all');
    input.value = '';
    input.focus();
    setAnnouncement(`Добавлена задача «${title}».`);
  }

  function moveFocusFrom(task: Task, selector: string) {
    const rows = [...(listRef.current?.children ?? [])];
    const index = visible.findIndex(item => item.id === task.id);
    const nextControl = (rows[index + 1] ?? rows[index - 1])?.querySelector<HTMLElement>(selector);
    (nextControl ?? inputRef.current)?.focus();
  }

  function toggleTask(task: Task, checked: boolean) {
    if (filter !== 'all') moveFocusFrom(task, 'input');
    updateTasks(current => current.map(item => (
      item.id === task.id ? { ...item, completed: checked } : item
    )));
    setAnnouncement(checked
      ? `Выполнена задача «${task.title}».`
      : `Задача «${task.title}» возвращена в работу.`);
  }

  function deleteTask(task: Task) {
    moveFocusFrom(task, 'button');
    updateTasks(current => current.filter(item => item.id !== task.id));
    setAnnouncement(`Удалена задача «${task.title}».`);
  }

  return (
    <Layout
      height="auto"
      content={
        <LayoutContent padding={0} isScrollable={false} role="presentation">
          <header className="masthead frame">
            <p className="brand">
              <span className="brand-mark"><Check size={19} aria-hidden="true" /></span>
              Порядок
            </p>
            <p className="storage-status" role="status">
              <Monitor size={16} aria-hidden="true" />
              {available ? 'Хранится в браузере' : 'Хранилище недоступно'}
            </p>
          </header>

          <main className="workspace frame">
            <section className="overview" aria-labelledby="page-title">
              <h1 id="page-title">Список задач</h1>
              <section className="completion" aria-labelledby="completion-label">
                <header className="completion-header">
                  <h2 id="completion-label">Выполнено</h2>
                  <p className="completion-count">{completed} <small>из {tasks.length}</small></p>
                </header>
                <progress
                  aria-labelledby="completion-label"
                  aria-valuetext={`${completed} из ${tasks.length}`}
                  value={completed}
                  max={tasks.length || 1}
                />
              </section>
            </section>

            <section className="sheet" aria-label="Задачи">
              <form className="entry" onSubmit={addTask}>
                <label htmlFor="task-title">Новая задача</label>
                <section className="entry-controls">
                  <input
                    id="task-title"
                    name="title"
                    ref={inputRef}
                    type="text"
                    required
                    maxLength={240}
                    autoComplete="off"
                    placeholder="Что нужно сделать?"
                    onInput={event => event.currentTarget.setCustomValidity('')}
                  />
                  <button className="add-button" type="submit">
                    <Plus size={19} aria-hidden="true" />
                    Добавить
                  </button>
                </section>
              </form>

              <nav className="filters" aria-label="Фильтр задач">
                {filters.map(item => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={item.id === filter}
                    onClick={() => setFilter(item.id)}
                  >
                    {item.label} <span className="filter-count">{counts[item.id]}</span>
                  </button>
                ))}
              </nav>

              {visible.length > 0 ? (
                <ul className="task-list" ref={listRef}>
                  {visible.map(task => (
                    <li className="task" key={task.id}>
                      <label className="task-label">
                        <span className="check-wrap">
                          <input
                            type="checkbox"
                            checked={task.completed}
                            onChange={event => toggleTask(task, event.currentTarget.checked)}
                          />
                          <Check size={15} aria-hidden="true" />
                        </span>
                        <span className="task-title">{task.title}</span>
                      </label>
                      <button
                        className="delete-button"
                        type="button"
                        aria-label={`Удалить задачу «${task.title}»`}
                        onClick={() => deleteTask(task)}
                      >
                        <Trash2 size={17} aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <section className="empty">
                  <span className="empty-mark"><ListChecks size={25} aria-hidden="true" /></span>
                  <p>{filters.find(item => item.id === filter)?.empty}</p>
                  {tasks.length === 0 && filter === 'all' && <small>Добавьте первую задачу выше.</small>}
                </section>
              )}
              <VisuallyHidden><p role="status">{announcement}</p></VisuallyHidden>
            </section>
          </main>
        </LayoutContent>
      }
    />
  );
}
